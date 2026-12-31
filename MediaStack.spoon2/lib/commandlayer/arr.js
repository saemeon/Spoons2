// Radarr and Sonarr in the launcher Command Layer: one list with the search and what the server says.
// A new title is added after a question; the last answers come first the next time.

"use strict"

const { common, sizeOf, timeLeft, percent, dayOf, line } = require("./common.js")
const remembered = require("../host/remembered.js")

const SECONDS = 5
// All but the downloads changes seldom, so it is read again after so many milliseconds.
const FRESH = 60_000
const SHORTEST = 2

const DOWNLOAD = { downloading: "", queued: "Queued", paused: "Paused", waitingToImport: "Waiting for import", importing: "Importing", blocked: "Needs your help", failed: "Failed", warning: "Warning", unknown: "" }
const EPISODES = { all: "All episodes", future: "Only those not out yet", firstSeason: "The first season", lastSeason: "The newest season" }
const RELEASES = { cinema: "In cinemas", digital: "Digital", disc: "On disc", episode: "" }
const STATES = { available: "Available", missing: "Missing", unmonitored: "Not monitored", notReleased: "" }

// The address has the language in it on some pages: imdb.com/de/title/….
const TITLE = /^https?:\/\/(?:www\.|m\.)?imdb\.com\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?title\/(tt\d{7,})/i

/**
 * The film or series of an IMDb page.
 * @param {any} item A tab or a link, whose label is the page's title
 * @returns {{ id: string, finds: string[] } | null} `finds` has both when the title does not say
 */
function imdbTitle(item) {
    const id = TITLE.exec(item?.url ?? "")?.[1]
    if (!id) return null
    const title = item.label ?? ""
    // "Inception (2010) - IMDb", but "Dark (TV Series 2017–2020) - IMDb".
    if (/\(TV (?:Mini[ -]?)?Series|\(TV Episode/i.test(title)) return { id, finds: ["series"] }
    return { id, finds: /\((?:19|20)\d\d\)/.test(title) ? ["film"] : ["film", "series"] }
}

const describeDownload = ({ detail, progress, state, secondsLeft, problem }) => line(detail, percent(progress), DOWNLOAD[state], state === "downloading" && secondsLeft !== null && timeLeft(secondsLeft), problem)

const timeOf = (date) => `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`

function describeRelease({ date, release, detail, state }) {
    const isEpisode = release === "episode"
    return line(date && dayOf(date) + (isEpisode ? ` ${timeOf(date)}` : ""), detail, RELEASES[release], STATES[state])
}

/**
 * @param {{ name: "radarr" | "sonarr", displayName: string, finds: "film" | "series", things: string, symbol: string, port: number, website: string }} app
 * @returns {(cl: any, create: (options: object) => any) => any} The plugin
 */
const arr = ({ name, displayName, finds, things, symbol, port, website }) => (cl, create) => {
    const service = create({ [name]: () => cl.setting("address") })[name]
    const { address, attempt, textOf, open, page, configuration, keyCommand, context } = common(cl, { name, displayName, port, keyTitle: "API Key", keyCommand: "setApiKey" }, () => service)
    /** @type {{ queue: any[], upcoming: any[], missing: any[], status: any } | null} What was last read */
    let known = null
    let readAt = -Infinity
    let problem = ""

    async function refresh() {
        try {
            const isOld = !known || Date.now() - readAt > FRESH
            const [queue, more] = await Promise.all([
                service.queue(), isOld ? Promise.all([service.upcoming(), service.missing(), service.status()]) : null,
            ])
            if (more) {
                const [upcoming, missing, status] = more
                known = { queue, upcoming, missing, status }
                readAt = Date.now()
            } else known = { ...known, queue }
            problem = ""
        } catch (error) {
            known = null
            problem = textOf(error)
        }
    }

    /**
     * Asks several things in one window, or one after the other when the launcher has its forms off.
     * @param {string} title
     * @param {{ name: string, placeholder: string, options: { label: string, value: any }[] }[]} fields
     * @returns {Promise<Record<string, any> | undefined>} Nothing when it was left
     */
    async function ask(title, fields) {
        if (cl.getCommands().some(({ id }) => id === "form.open")) return cl.executeCommand("form.open", { title, fields })
        const answers = {}
        for (const { name: field, placeholder, options } of fields) {
            const answer = await cl.executeCommand("quickOpen.input", { placeholder: `${title}: ${placeholder}`, options })
            if (answer === undefined || answer === null) return undefined
            answers[field] = answer
        }
        return answers
    }

    const add = ({ mediaId, label }) => attempt(async () => {
        const { qualities, folders, episodes } = await service.choices()
        if (!qualities.length || !folders.length) { cl.alert(`${displayName} needs a ${qualities.length ? "root folder" : "quality profile"} in its settings first`); return }
        const last = remembered.get(`${name}.add`) ?? {}
        // A form begins with the first choice, so the last answer goes there.
        const field = (id, placeholder, options) => ({ name: id, placeholder, options: [...options.filter(({ value }) => value === last[id]), ...options.filter(({ value }) => value !== last[id])] })
        const answers = await ask(`Add “${label}” to ${displayName}`, [
            field("quality", "Quality", qualities.map((quality) => ({ label: quality.name, value: quality.id }))),
            field("folder", "Folder", folders.map(({ path, free }) => ({ label: line(path, free !== null && `${sizeOf(free)} free`), value: path }))),
            ...episodes.length ? [field("episodes", "Which episodes", episodes.map((value) => ({ label: EPISODES[value], value })))] : [],
            // Words, since the launcher's own question takes no "false" for an answer.
            field("search", "Search for it now", [{ label: "No, wait for new releases", value: "later" }, { label: "Yes", value: "now" }]),
        ])
        if (!answers) return
        const { search: when, ...choice } = answers
        const added = await service.add({ id: mediaId, title: label }, { ...choice, searchNow: when === "now" })
        remembered.set(`${name}.add`, answers)
        cl.alert(`${added.title} is in ${displayName} now${when === "now" ? ", which searches for it" : ""}`)
        // The lists have it at their next read.
        readAt = -Infinity
        cl.invalidate()
    })

    // A title that is there opens its page, a new one asks how to add it.
    const titleRow = ({ id: mediaId, title, year, inLibrary, hasFile, page: url, imdbId }) => ({
        kind: "url", id: url, url, imdbId, mediaId, isNew: !inLibrary, mediaService: name, label: title, icon: { symbol: inLibrary ? "checkmark.circle" : "plus.circle" },
        description: line(year, inLibrary ? line(`In ${displayName}`, hasFile !== undefined && (hasFile ? "Available" : "No file yet")) : `Add it to ${displayName}…`), command: inLibrary ? "browser.open" : `${name}.add`,
    })

    async function titles(query) {
        const text = query.trim()
        if (text.length < SHORTEST || !address()) return []
        const url = service.searchPage(text)
        const browser = { kind: "url", id: url, url, label: `Search ${displayName} for “${text}”`, description: "In the browser", icon: { symbol }, command: "browser.open" }
        try {
            return [...(await service.search(text)).map(titleRow), browser]
        } catch (error) {
            return [{ label: textOf(error), description: displayName, enabled: false, icon: { symbol: "exclamationmark.triangle" } }, browser]
        }
    }

    // A list of the panel that opens from one row, with how many it has.
    const list = (id, label, icon, field, value, noun) => ({
        type: "sub", id, label, icon: { symbol: icon }, when: () => problem === "", value: () => known ? known[field].length || "Nothing" : "…",
        items: [
            { type: "status", id: `${id}Nothing`, label: noun, when: () => !known?.[field].length, get: () => problem || (known ? "Nothing" : "…") },
            { type: "each", id: `${id}Entry`, entries: () => known?.[field] ?? [], key: (entry) => entry.id, label: ({ title }) => title, value, icon: { symbol }, command: (entry) => page(entry.page) },
        ],
    })

    const search = (text) => attempt(() => open(service.searchPage(text)))

    return {
        name, displayName,
        description: `Searches ${displayName} for a ${finds} and says whether it is there already, adds a new one, and shows what is downloading, what comes next and what is missing. It needs the address of your ${displayName} and its API key.`,
        links: { [displayName]: website },
        configuration,
        commands: [
            {
                id: `${name}.search`, title: "Search for ${query}", category: displayName, icon: { symbol }, when: `${name}Address`,
                args: { query: { text: true, placeholder: `Search ${displayName} for a ${finds}` } }, run: ({ query }) => search(query),
            },
            {
                id: `${name}.searchPage`, title: `Find This IMDb Page in ${displayName}`, category: "Browser", icon: { symbol }, when: `${name}Address`,
                args: { page: { kind: ["tab", "url"], when: `${name}Title`, current: "activeTab", preferCurrent: true, optional: true } },
                run: ({ page: item }) => {
                    const found = imdbTitle(item)
                    if (!found) { cl.alert("No page of a film or series on IMDb is in front"); return undefined }
                    return search(`imdb:${found.id}`)
                },
            },
            {
                id: `${name}.add`, title: `Add to ${displayName}…`, category: displayName, icon: { symbol: "plus.circle" }, palette: false,
                args: { title: { kind: "url", when: `isNew && mediaService == '${name}'` } }, run: ({ title }) => add(title),
            },
            {
                id: `${name}.openImdb`, title: "Open on IMDb", category: displayName, icon: { symbol: "globe" }, palette: false,
                args: { title: { kind: "url", when: `imdbId && mediaService == '${name}'` } }, run: ({ title }) => open(`https://www.imdb.com/title/${title.imdbId}/`),
            },
            keyCommand,
        ],
        context: { ...context, [`${name}Title`]: { item: true, get: (ctx, item) => imdbTitle(item)?.finds.includes(finds) ?? false } },
        sources: { [`${name}.titles`]: { mode: "search", kinds: ["url"], pickers: [name], delay: 0.35, rows: titles } },
        panel: {
            title: displayName, prefix: `${name} `, placeholder: `Search for a ${finds}`, every: SECONDS, refresh,
            description: `Search for a ${finds}, and see what is downloading, what comes next and what is missing.`,
            items: [
                { type: "status", id: "problem", label: "Not connected", icon: { symbol: "exclamationmark.triangle" }, when: () => problem !== "", get: () => problem },
                list("downloading", "Downloading", "arrow.down.circle", "queue", describeDownload, "Downloading"),
                list("upcoming", "Coming Up", "calendar", "upcoming", describeRelease, "Coming up"),
                list("missing", "Missing", "questionmark.circle", "missing", describeRelease, `Missing ${things}`),
                {
                    type: "each", id: "health", entries: () => known?.status.problems ?? [], key: ({ message }) => message, label: ({ message }) => message,
                    value: ({ level }) => level === "error" ? "Error" : "Warning", icon: { symbol: "exclamationmark.triangle" }, command: () => page(`${address()}/system/status`),
                },
                {
                    type: "each", id: "open", entries: () => address() ? [displayName] : [], label: () => "Open the Web Interface", icon: { symbol: "globe" },
                    value: () => known ? `Version ${known.status.version}` : "", command: () => page(address()),
                },
            ],
        },
    }
}

module.exports = {
    radarr: arr({ name: "radarr", displayName: "Radarr", finds: "film", things: "films", symbol: "film", port: 7878, website: "https://radarr.video" }),
    sonarr: arr({ name: "sonarr", displayName: "Sonarr", finds: "series", things: "episodes", symbol: "tv", port: 8989, website: "https://sonarr.tv" }),
    imdbTitle, describeDownload, describeRelease,
}
