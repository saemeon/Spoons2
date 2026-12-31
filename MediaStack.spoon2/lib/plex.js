// Plex: finds a title and the episode that comes next, and says what is playing.

"use strict"

const { createService } = require("./service.js")

const WEB = "https://app.plex.tv/desktop/#!/server"
const FOUND = 20
const TYPES = { show: "series", movie: "film" }

// "Dr." is said as "doctor", and "The Wire" as "Wire".
const words = (text) => (text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").match(/[\p{L}\p{N}]+/gu) ?? [])
    .filter((word, index) => index > 0 || word !== "the").map((word) => word === "doctor" ? "dr" : word)

/**
 * The titles that were meant: the ones with this very name, else with all these words, else with
 * no other words than these, as "House" for "Dr. House".
 * @param {string} text
 * @param {{ title: string }[]} titles
 */
function meant(text, titles) {
    const said = words(text)
    const rules = [(name) => name.join(" ") === said.join(" "), (name) => said.every((word) => name.includes(word)), (name) => name.length > 0 && name.every((word) => said.includes(word))]
    for (const rule of rules) {
        const fitting = titles.filter(({ title }) => rule(words(title)))
        if (fitting.length) return fitting
    }
    return []
}

function seen({ type, viewCount = 0, viewOffset = 0, leafCount = 0, viewedLeafCount = 0 }) {
    if (type === "show") return leafCount > 0 && viewedLeafCount >= leafCount ? "watched" : viewedLeafCount ? "inProgress" : "unwatched"
    return viewOffset ? "inProgress" : viewCount ? "watched" : "unwatched"
}

/** A title, or an episode with its `series`, `season` and `episode`. */
const item = (data) => ({
    id: String(data.ratingKey), title: data.title ?? "", type: TYPES[data.type] ?? data.type, year: data.year ?? null, watched: seen(data),
    ...(data.type === "episode" ? { series: data.grandparentTitle ?? "", season: data.parentIndex ?? null, episode: data.index ?? null } : {}),
})

const session = (data) => ({
    ...item(data), key: String(data.sessionKey ?? data.ratingKey), ...(data.type === "track" ? { artist: data.grandparentTitle ?? "" } : {}),
    user: data.User?.title ?? "", device: data.Player?.title ?? "", isPaused: data.Player?.state === "paused",
    progress: data.duration ? Math.min(1, (data.viewOffset ?? 0) / data.duration) : null,
})

function createPlex(options) {
    const service = createService({ name: "Plex", keyName: "token", headers: (key) => ({ "X-Plex-Token": key }) }, options)
    const ask = (path) => service.read(path, ({ MediaContainer: content }) => content)
    /** @type {{ address: string, id: string } | null} The server's own id, once it was read */
    let known = null

    async function search(text) {
        const { Hub: hubs = [] } = await ask(`/hubs/search?query=${encodeURIComponent(text)}&limit=${FOUND}`)
        return hubs.filter(({ type }) => type in TYPES).flatMap(({ Metadata: titles = [] }) => titles).map(item)
    }

    return {
        // What fits the text. Without that, the last word is searched too, and everything found is given.
        async find(text) {
            const found = await search(text)
            const fitting = meant(text, found)
            const last = words(text).at(-1)
            if (fitting.length || !last || last === text.toLowerCase()) return fitting.length ? fitting : found
            const more = (await search(last)).filter((title) => !found.some((each) => each.id === title.id))
            const others = meant(text, more)
            return others.length ? others : [...found, ...more]
        },

        async next(title) {
            if (title.type !== "series") return title
            const { Metadata: [details] = [] } = await ask(`/library/metadata/${title.id}?includeOnDeck=1`)
            const next = [details?.OnDeck?.Metadata].flat()[0]
            return next ? { ...item({ type: "episode", ...next }), series: next.grandparentTitle ?? title.title } : title
        },

        async page({ id }) {
            const place = service.where()
            if (known?.address !== place) known = { address: place, id: (await ask("/identity")).machineIdentifier }
            return `${WEB}/${known.id}/details?key=${encodeURIComponent(`/library/metadata/${id}`)}`
        },

        async playing() {
            const { Metadata: sessions = [] } = await ask("/status/sessions")
            return sessions.map(session)
        },
        ...service.shared,
    }
}

module.exports = { createPlex, meant }
