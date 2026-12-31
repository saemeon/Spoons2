// A stand-in for the parts of Hammerspoon that MediaStack uses, with made-up servers behind it.

"use strict"

/** Lets everything that is ready run. */
const settle = async () => { for (let turn = 0; turn < 8; turn++) await new Promise((resolve) => setImmediate(resolve)) }

const base64 = (text) => Buffer.from(text, "utf8").toString("base64").replace(/.{76}/g, "$&\n")

/** The options that curl was given, by name; one that can come twice is a list. */
function optionsOf(input) {
    const options = { header: [], "data-urlencode": [], "data-raw": undefined }
    for (const line of input.split("\n")) {
        const [, name, quoted] = /^([\w-]+) = "(.*)"$/.exec(line) ?? []
        const value = quoted.replace(/\\(.)/g, "$1")
        if (Array.isArray(options[name])) options[name].push(value)
        else options[name] = value
    }
    return options
}

/**
 * Puts the stand-in in place.
 * @param {Record<string, { key?: string, answers: Record<string, any>, status?: number, body?: string, isDown?: boolean, refuses?: string }>} [servers]
 *   By address. An answer is by the start of its path; a function gets the path. With `key`, a call
 *   without that key is refused
 */
function install(servers = {}) {
    const world = {
        servers, calls: /** @type {{ url: string, path: string, headers: string[], form: string[], json: any }[]} */ ([]), tasks: /** @type {any[]} */ ([]),
        /** What is in the Keychain, by service and address. */
        keys: /** @type {Record<string, string>} */ ({}),
        /** What the person types into the dialog; null for Cancel. */
        typed: /** @type {string | null} */ (null),
        /** A call with this text in it waits in `held` until a test runs it. */
        slow: "", held: /** @type {(() => void)[]} */ ([]),
        /** What is kept in the user defaults. */
        kept: /** @type {Record<string, any>} */ ({}),
        paths: () => world.calls.map(({ path }) => path),
    }
    function curl(input) {
        const { url, header: headers, "data-urlencode": form, "data-raw": raw } = optionsOf(input)
        const address = Object.keys(servers).find((each) => url.startsWith(each))
        const path = url.slice(address?.length ?? 0)
        const json = raw && JSON.parse(raw)
        world.calls.push({ url, path, headers, form, json })
        const server = address && servers[address]
        if (!server || server.isDown) return "\n000"
        if (server.key && !headers.some((each) => each.endsWith(server.key ?? ""))) return "no\n401"
        if (server.status) return `${server.body ?? "no"}\n${server.status}`
        if (server.refuses && raw && path === server.refuses) return "no\n500"
        const known = Object.keys(server.answers).filter((each) => path.startsWith(each)).sort((a, b) => b.length - a.length)[0]
        if (known === undefined) return "not found\n404"
        const answer = typeof server.answers[known] === "function" ? server.answers[known](path, form, json) : server.answers[known]
        return `${typeof answer === "string" ? answer : JSON.stringify(answer)}\n200`
    }
    globalThis.hs = {
        task: {
            create(path, args, onEnd, _, onOutput) {
                const task = {
                    path, args, input: "",
                    start() { if (path !== "/bin/sh") setImmediate(run); return task },
                    sendInput(text) { task.input += text },
                    closeInput() { if (world.slow && task.input.includes(world.slow)) world.held.push(run); else setImmediate(run) },
                }
                function run() {
                    if (path === "/bin/sh") onOutput("stdout", base64(curl(task.input)))
                    else if (world.typed !== null) onOutput("stdout", `${world.typed}\n`)
                    onEnd(path !== "/bin/sh" && world.typed === null ? 1 : 0)
                }
                world.tasks.push(task)
                return task
            },
        },
        hashing: { base64Decode: (text) => Buffer.from(text, "base64").toString("utf8") },
        userdefaults: { get: (key) => world.kept[key] ?? null, set: (key, value) => { world.kept[key] = value } },
        keychain: {
            isAvailable: true,
            get: async (service, account) => world.keys[`${service} ${account}`] ?? null,
            set: (service, account, secret) => { world.keys[`${service} ${account}`] = secret },
            remove: (service, account) => { const had = `${service} ${account}` in world.keys; delete world.keys[`${service} ${account}`]; return had },
        },
    }
    return Object.assign(world, { remove: () => { delete globalThis.hs } })
}

// Made-up answers in the form of each server.

const ADDRESS = { plex: "http://10.0.0.1:32400", qbittorrent: "http://10.0.0.1:8080", radarr: "http://10.0.0.1:7878", sonarr: "http://10.0.0.1:8989" }
const inHours = (hours) => new Date(Date.now() + hours * 3_600_000).toISOString()

const plexServer = (over = {}) => ({
    key: "t0k",
    answers: {
        "/identity": { MediaContainer: { machineIdentifier: "abc" } },
        "/hubs/search": { MediaContainer: { Hub: [
            { type: "actor", Metadata: [{ title: "House Actor" }] },
            { type: "show", Metadata: [{ type: "show", ratingKey: "10", title: "Dr. House", year: 2004, leafCount: 10, viewedLeafCount: 4 }, { type: "show", ratingKey: "20", title: "Paper Boats", year: 2013, leafCount: 5, viewedLeafCount: 5 }] },
            { type: "movie", Metadata: [{ type: "movie", ratingKey: "30", title: "The Long Pier", year: 2010, viewCount: 1 }] },
        ] } },
        "/library/metadata/10": { MediaContainer: { Metadata: [{ OnDeck: { Metadata: { ratingKey: "15", title: "Fifth", parentIndex: 3, index: 5 } } }] } },
        "/library/metadata/20": { MediaContainer: { Metadata: [{}] } },
        "/status/sessions": { MediaContainer: { Metadata: [
            { type: "episode", ratingKey: "15", sessionKey: "1", title: "Fifth", grandparentTitle: "Dr. House", parentIndex: 3, index: 5, duration: 1000, viewOffset: 439, User: { title: "Anna" }, Player: { title: "Living Room", state: "playing" } },
            { type: "movie", ratingKey: "30", sessionKey: "2", title: "The Long Pier", duration: 1000, viewOffset: 100, User: { title: "Ben" }, Player: { title: "Tablet", state: "paused" } },
        ] } },
        ...over,
    },
})

const TORRENTS = [
    { hash: "a1", name: "Debian", state: "downloading", progress: 0.4399, size: 4e9, dlspeed: 5_120_000, eta: 720, magnet_uri: "magnet:?xt=urn:btih:a1" },
    { hash: "b2", name: "Ubuntu", state: "stoppedDL", progress: 0.999, dlspeed: 0, eta: 8640000, magnet_uri: "magnet:?xt=urn:btih:b2" },
    { hash: "c3", name: "Fedora", state: "stalledUP", progress: 1, upspeed: 0, eta: 8640000, magnet_uri: "magnet:?xt=urn:btih:c3" },
]
const qbittorrentServer = (over = {}) => ({
    answers: { "/api/v2/torrents/info": (path) => path.includes("filter=downloading") ? TORRENTS.slice(0, 2) : TORRENTS, "/api/v2/torrents/stop": "", "/api/v2/torrents/start": "", ...over },
})

const setup = {
    "/api/v3/qualityprofile": [{ id: 1, name: "Any", items: [] }, { id: 4, name: "HD" }],
    "/api/v3/rootfolder": [{ id: 1, path: "/media/a", accessible: true, freeSpace: 2.5e12 }, { id: 2, path: "/media/b", accessible: true }, { id: 3, path: "/gone", accessible: false }],
}

const film = { id: 7, tmdbId: 111, imdbId: "tt0000111", title: "The Long Pier", year: 2010, monitored: true }
const radarrServer = (over = {}) => ({
    key: "r4d",
    answers: {
        ...setup, "/api/v3/movie": (path, form, json) => ({ ...json, id: 70 }),
        "/api/v3/movie/lookup": [{ ...film, hasFile: true }, { tmdbId: 222, title: "The Longer Pier", year: 0 }],
        "/api/v3/queue": { totalRecords: 1, records: [{ id: 1, downloadId: "D1", movie: film, title: "The.Long.Pier.2010", size: 100, sizeleft: 25, status: "completed", trackedDownloadStatus: "warning", trackedDownloadState: "importBlocked", statusMessages: [{ title: "The.Long.Pier.2010", messages: ["Not an upgrade", "Not an upgrade"] }] }] },
        "/api/v3/calendar": [
            { ...film, id: 8, tmdbId: 333, title: "Later", hasFile: false, isAvailable: false, inCinemas: inHours(-900), digitalRelease: inHours(300) },
            { ...film, id: 9, tmdbId: 444, title: "Sooner", hasFile: true, isAvailable: true, inCinemas: inHours(100), physicalRelease: inHours(200) },
        ],
        "/api/v3/wanted/missing": { records: [{ ...film, id: 11, title: "Not Out", isAvailable: false, digitalRelease: inHours(500) }, { ...film, id: 12, title: "Older", isAvailable: true, digitalRelease: inHours(-900) }, { ...film, id: 13, title: "Newer", isAvailable: true, inCinemas: inHours(-2000), digitalRelease: inHours(-100), physicalRelease: inHours(400) }] },
        "/api/v3/system/status": { version: "7.0.0" }, "/api/v3/health": [{ type: "ok", message: "fine" }, { type: "warning", message: "An indexer is down" }],
        ...over,
    },
})

const series = { id: 5, tvdbId: 555, title: "Dr. House", titleSlug: "dr-house", year: 2004 }
const episode = (number, more = {}) => ({ id: 100 + number, seasonNumber: 2, episodeNumber: number, title: `Number ${number}`, ...more })
const sonarrServer = (over = {}) => ({
    key: "s0n",
    answers: {
        ...setup, "/api/v3/series": (path, form, json) => ({ ...json, id: 70, titleSlug: "paper-boats" }),
        "/api/v3/series/lookup": [series, { ...series, id: 0, tvdbId: 666, title: "Paper Boats" }],
        "/api/v3/queue": { records: [
            ...[1, 2, 3].map((number) => ({ id: number, downloadId: "PACK", series, episode: episode(number), size: 300, sizeleft: 150, timeleft: "1.02:03:04", status: "downloading", trackedDownloadStatus: "ok" })),
            { id: 9, downloadId: "ONE", series, episode: episode(4), size: 0, sizeleft: 0, status: "queued" },
            { id: 10, title: "Something.Unknown", size: 10, sizeleft: 0, status: "failed", errorMessage: "No space left" },
        ] },
        "/api/v3/calendar": [episode(6, { series, hasFile: false, monitored: true, airDateUtc: inHours(30) }), episode(5, { series, hasFile: false, monitored: true, airDateUtc: inHours(-0.01) })],
        "/api/v3/wanted/missing": { records: [episode(4, { series, hasFile: false, monitored: true, airDateUtc: inHours(-200) })] },
        "/api/v3/system/status": { version: "4.0.0" }, "/api/v3/health": [],
        ...over,
    },
})

module.exports = { install, settle, ADDRESS, inHours, plexServer, qbittorrentServer, radarrServer, sonarrServer }
