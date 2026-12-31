// What Radarr and Sonarr share. They have the same API but for the names of a few things: `radarr.js`
// and `sonarr.js` say how a film and an episode are read. The one thing that changes the server is `add`.

"use strict"

const { createService } = require("./service.js")

const DAY = 24 * 60 * 60 * 1000
// The server gives 10 without a size.
const ALL = 1000
// The server fetches the details of a new title from the internet before it answers.
const ADD_SECONDS = 30

/** Seconds from "1.02:03:04" or "02:03:04", or null. */
function secondsOf(time) {
    const parts = /^(?:(\d+)\.)?(\d+):(\d\d):(\d\d)/.exec(time ?? "")
    if (!parts) return null
    const [days, hours, minutes, seconds] = parts.slice(1).map((part) => Number(part ?? 0))
    return ((days * 24 + hours) * 60 + minutes) * 60 + seconds
}

/** What a title or episode is, from whether it has a file, is out and is wanted. */
const stateOf = ({ hasFile, monitored, isOut }) => hasFile ? "available" : !monitored ? "unmonitored" : isOut ? "missing" : "notReleased"

// How far a download is, or what the server does with it afterwards.
function downloadState({ status, trackedDownloadState: tracked }) {
    if (status === "completed") return { importing: "importing", imported: "importing", importBlocked: "blocked", failed: "failed", failedPending: "failed" }[tracked] ?? "waitingToImport"
    return { downloading: "downloading", paused: "paused", queued: "queued", delay: "queued", failed: "failed", warning: "warning", downloadClientUnavailable: "warning" }[status] ?? "unknown"
}

function reason({ errorMessage, statusMessages = [], trackedDownloadStatus: level }) {
    if (errorMessage) return errorMessage
    if (!level || level === "ok") return ""
    return [...new Set(statusMessages.flatMap(({ title, messages }) => messages?.length ? messages : [title]))].filter(Boolean).join("; ")
}

/**
 * @param {object} app
 * @param {string} app.name "Radarr" or "Sonarr"
 * @param {string} app.lookup The path of the search
 * @param {string} app.include What the lists have to add to an entry, as part of a URL
 * @param {string} app.newest The order that has the newest missing ones first
 * @param {number} app.days How far ahead `upcoming` looks
 * @param {boolean} [app.hidesSome] Whether its missing ones have some that are not out yet
 * @param {(entry: any) => any} app.found A title of the search
 * @param {(entry: any) => string} app.path Its page in the app
 * @param {(entry: any) => string} app.term What the app's search finds exactly this title with
 * @param {string} app.add The path a new title is sent to
 * @param {Record<string, string>} app.episodes Which episodes can be wanted, in our words and the server's; empty for films
 * @param {(entry: any) => number} app.id What the title has in the database that both sides know
 * @param {(id: number, searchNow: boolean, episodes: string) => object} app.added What a new title needs beside its name, quality and folder
 * @param {(entries: any[]) => { title: string, detail: string, path: string }} app.download The rows of one download
 * @param {(entry: any, from: number, to: number) => any} app.release One that comes or is missing
 */
const arr = (app) => (options) => {
    const service = createService({ name: app.name, keyName: "API key", headers: (key) => ({ "X-Api-Key": key }) }, options)
    const list = (path) => service.read(`/api/v3${path}`, (content) => Array.isArray(content) ? content : undefined)
    const records = (path) => service.read(`/api/v3${path}`, (content) => Array.isArray(content?.records) ? content.records : undefined)
    const at = (path) => `${service.where()}${path}`
    const searchPage = (text) => at(`/add/new?term=${encodeURIComponent(text)}`)

    // A release of ours in the words for the caller.
    function release(entry, from, to) {
        const { path, date, hasFile, monitored, isOut = date !== null && date <= Date.now(), ...rest } = app.release(entry, from, to)
        return { ...rest, date: date === null ? null : new Date(date), state: stateOf({ hasFile, monitored, isOut }), page: at(path) }
    }

    return {
        searchPage,

        async search(text) {
            return (await list(`${app.lookup}?term=${encodeURIComponent(text)}`)).map((entry) => {
                const inLibrary = entry.id > 0
                return { id: app.id(entry), title: entry.title ?? "", year: entry.year || null, imdbId: entry.imdbId ?? "", inLibrary, ...app.found(entry), page: inLibrary ? at(app.path(entry)) : searchPage(app.term(entry)) }
            })
        },

        async choices() {
            const [qualities, folders] = await Promise.all([list("/qualityprofile"), list("/rootfolder")])
            return {
                qualities: qualities.map(({ id, name }) => ({ id, name })),
                folders: folders.filter(({ accessible }) => accessible !== false).map(({ path, freeSpace }) => ({ path, free: freeSpace ?? null })),
                episodes: Object.keys(app.episodes),
            }
        },

        async add({ id, title }, { quality, folder, searchNow = false, episodes = "all" }) {
            if (!(id > 0) || !title) throw new Error("[MediaStack] add: a title of the search is needed")
            if (!quality || !folder) throw new Error("[MediaStack] add: a quality and a folder are needed, see choices()")
            const wanted = app.episodes[episodes]
            if (!wanted && Object.keys(app.episodes).length) throw new Error(`[MediaStack] add: there is no choice "${episodes}" of episodes`)
            const json = { title, qualityProfileId: quality, rootFolderPath: folder, monitored: true, ...app.added(id, searchNow, wanted) }
            try {
                const entry = await service.read(`/api/v3${app.add}`, (content) => content.id > 0 ? content : undefined, { json, seconds: Math.max(options.timeout, ADD_SECONDS) })
                return { title: entry.title ?? title, page: at(app.path(entry)) }
            } catch (error) {
                // The server may have done it and only been slow to say so.
                if (error.code === "silent") error.message += `. Look in ${app.name} whether “${title}” is there before you add it again`
                throw error
            }
        },

        async queue() {
            /** @type {Map<string, any[]>} The entries of each download: a season is one for each episode */
            const downloads = new Map()
            for (const entry of await records(`/queue?page=1&pageSize=${ALL}&${app.include}`)) {
                const id = String(entry.downloadId || entry.id)
                downloads.set(id, [...downloads.get(id) ?? [], entry])
            }
            return [...downloads].map(([id, entries]) => {
                const total = (field) => entries.reduce((sum, entry) => sum + (entry[field] ?? 0), 0)
                const [first] = entries
                const { path, ...about } = app.download(entries)
                return {
                    id, ...about, state: downloadState(first), problem: reason(first), secondsLeft: secondsOf(first.timeleft),
                    progress: total("size") ? 1 - total("sizeleft") / total("size") : 0, page: at(path),
                }
            })
        },

        async upcoming(days = app.days) {
            const today = new Date()
            today.setHours(0, 0, 0, 0)
            const [from, to] = [today.getTime(), today.getTime() + days * DAY]
            const found = await list(`/calendar?start=${new Date(from).toISOString()}&end=${new Date(to).toISOString()}&${app.include}`)
            return found.map((entry) => release(entry, from, to)).sort((a, b) => a.date - b.date)
        },

        async missing(limit = 50) {
            const found = await records(`/wanted/missing?page=1&pageSize=${app.hidesSome ? ALL : limit}&sortKey=${app.newest}&sortDirection=descending&monitored=true&${app.include}`)
            return found.filter((entry) => entry.isAvailable !== false).map((entry) => release(entry, -Infinity, Date.now()))
                .sort((a, b) => b.date - a.date).slice(0, limit)
        },

        async status() {
            const [{ version }, health] = await Promise.all([service.read("/api/v3/system/status", (content) => content.version ? content : undefined), list("/health")])
            return { version, problems: health.filter(({ type }) => type === "warning" || type === "error").map(({ type, message }) => ({ level: type, message })) }
        },
        ...service.shared,
    }
}

module.exports = { arr, secondsOf }
