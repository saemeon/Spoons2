// Plex in the launcher Command Layer: "watch House", and what is playing.

"use strict"

const { common, percent, line } = require("./common.js")

const TYPES = { series: "Series", film: "Film" }
const WATCHED = { watched: "Watched", inProgress: "In progress", unwatched: "" }

const describe = ({ type, year, watched }) => line(TYPES[type], year, WATCHED[watched])
const two = (number) => String(number).padStart(2, "0")

/** What is playing, as a name. */
const nameOf = ({ title, series, season, episode, artist }) => series ? line(series, season !== null && episode !== null && `S${two(season)}E${two(episode)}`, title) : line(artist, title)

/**
 * @param {any} cl What the launcher gives a plugin
 * @param {(options: object) => any} create Makes the services
 */
function plugin(cl, create) {
    const { plex } = create({ plex: () => cl.setting("address") })
    const { attempt, textOf, open, page, configuration, keyCommand, context } = common(cl, { name: "plex", displayName: "Plex", port: 32400, keyTitle: "Token", keyCommand: "setToken" }, () => plex)
    let sessions = null
    let problem = ""

    async function refresh() {
        try {
            const playing = await plex.playing()
            sessions = await Promise.all(playing.map(async (session) => ({ ...session, page: await plex.page(session) })))
            problem = ""
        } catch (error) {
            sessions = null
            problem = textOf(error)
        }
    }

    const watch = (text) => attempt(async () => {
        const titles = await plex.find(text)
        if (!titles.length) { cl.alert(`Plex has nothing called “${text}”`); return undefined }
        const title = titles.length === 1 ? titles[0] : await cl.executeCommand("quickOpen.input", {
            placeholder: `Which “${text}”?`,
            options: titles.map((each) => ({ label: each.title, key: each.id, description: describe(each), value: each, icon: { symbol: each.type === "series" ? "tv" : "film" } })),
        })
        if (!title) return undefined
        const next = await plex.next(title)
        if (next !== title) cl.alert(`${title.title}: season ${next.season}, episode ${next.episode}`)
        return open(await plex.page(next))
    })

    return {
        name: "plex", displayName: "Plex",
        description: "Finds a series or film on your Plex server and opens it in the browser, a series at its next episode. It also shows what is playing. It needs the address of your server and a token.",
        links: { Plex: "https://www.plex.tv", token: "https://support.plex.tv/articles/204059436-finding-an-authentication-token-x-plex-token/" },
        configuration, configurationDefaults: { "plex.enabled": false }, context,
        commands: [
            {
                id: "plex.watch", title: "Watch ${query}", category: "Plex", icon: { symbol: "play.rectangle" }, prefix: "watch ", when: "plexAddress",
                args: { title: { text: true, placeholder: "A series or film on your Plex server" } }, run: ({ title }) => watch(title),
            },
            keyCommand,
        ],
        panel: {
            title: "Plex: Now Playing", prefix: "plex ", placeholder: "What is playing on your server", every: 10, refresh,
            description: "What is playing on your Plex server, for whom and on which device.",
            items: [
                { type: "status", id: "problem", label: "Not connected", icon: { symbol: "exclamationmark.triangle" }, when: () => problem !== "", get: () => problem },
                { type: "status", id: "nothing", label: "Now playing", icon: { symbol: "play.rectangle" }, when: () => problem === "" && !sessions?.length, get: () => sessions ? "Nothing" : "…" },
                {
                    type: "each", id: "session", entries: () => sessions ?? [], key: ({ key }) => key, label: nameOf,
                    value: ({ user, device, progress, isPaused }) => line(user, device, progress !== null && percent(progress), isPaused && "Paused"),
                    icon: ({ isPaused }) => ({ symbol: isPaused ? "pause.fill" : "play.fill" }), command: (session) => page(session.page),
                },
            ],
        },
    }
}

module.exports = { plugin, nameOf }
