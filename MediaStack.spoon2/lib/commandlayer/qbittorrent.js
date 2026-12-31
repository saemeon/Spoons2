// qBittorrent in the launcher Command Layer: a list of torrents that is read again while it is
// shown. A pick pauses or resumes one.

"use strict"

const { common, sizeOf, timeLeft, percent, line } = require("./common.js")

const SECONDS = 2
const STATES = {
    paused: "Paused", finished: "Finished", queued: "Queued", waiting: "Waiting for peers", preparing: "Getting the details", checking: "Checking",
    moving: "Moving", error: "Error", missingFiles: "Files are missing", unknown: "",
}
const SHOW = { downloading: "Downloading", active: "Active", stopped: "Paused or Finished", completed: "Complete", errored: "With an Error", all: "All" }

/** A torrent as a line: how far it is, how fast, and how long it still takes. */
function describe({ progress, state, downloadSpeed, uploadSpeed, secondsLeft }) {
    if (state === "seeding") return line(percent(progress), "Seeding", uploadSpeed > 0 && `${sizeOf(uploadSpeed)}/s`)
    if (state in STATES) return line(percent(progress), STATES[state])
    return line(percent(progress), `${sizeOf(downloadSpeed)}/s`, secondsLeft !== null && timeLeft(secondsLeft))
}

/**
 * @param {any} cl What the launcher gives a plugin
 * @param {(options: object) => any} create Makes the services
 */
function plugin(cl, create) {
    const { qbittorrent } = create({ qbittorrent: () => cl.setting("address") })
    const { address, attempt, textOf, open, configuration, keyCommand, context } = common(cl, { name: "qbittorrent", displayName: "qBittorrent", port: 8080, keyTitle: "API Key", keyCommand: "setApiKey" }, () => qbittorrent)
    let torrents = []
    let problem = ""
    let show = "downloading"

    async function refresh() {
        const asked = show
        try {
            const found = await qbittorrent.torrents(asked)
            // Another choice was made meanwhile.
            if (asked !== show) return
            torrents = found
            problem = ""
        } catch (error) {
            torrents = []
            problem = textOf(error)
        }
    }

    const pauseOrResume = (torrent) => attempt(async () => {
        await (torrent.isPaused ? qbittorrent.resume(torrent) : qbittorrent.pause(torrent))
        const isDone = torrent.progress >= 1
        const state = torrent.isPaused ? (isDone ? "seeding" : "queued") : isDone ? "finished" : "paused"
        // Shown at once; the next read says what it became.
        torrents = torrents.map((each) => each.id === torrent.id ? { ...each, state, isPaused: !torrent.isPaused } : each)
    })

    // Gives what the question for a torrent offers.
    const choices = async () => (await attempt(() => qbittorrent.torrents()) ?? []).filter(({ magnet }) => magnet)
        .map((torrent) => ({ label: torrent.name, key: torrent.id, description: describe(torrent), value: torrent }))

    const downloading = () => torrents.filter(({ isPaused, progress }) => !isPaused && progress < 1)

    return {
        name: "qbittorrent", displayName: "qBittorrent",
        description: "Lists the torrents of qBittorrent with progress and speed. Pick one to pause or resume it. Needs its web interface (version 5), and an API key if that asks for a sign-in.",
        links: { qBittorrent: "https://www.qbittorrent.org" },
        configuration, configurationDefaults: { "qbittorrent.enabled": false }, context,
        commands: [
            { id: "qbittorrent.open", title: "Open the Web Interface", category: "qBittorrent", icon: { symbol: "globe" }, when: "qbittorrentAddress", run: () => open(address()) },
            {
                id: "qbittorrent.copyMagnet", title: "Copy Magnet Link", category: "qBittorrent", icon: { symbol: "link" }, when: "qbittorrentAddress",
                args: { torrent: { options: choices, placeholder: "Of which torrent", empty: "No torrent" } }, run: ({ torrent }) => cl.host.clipboard.write(torrent.magnet),
            },
            keyCommand,
        ],
        panel: {
            title: "qBittorrent", prefix: "qbittorrent ", placeholder: "Pick a torrent to pause or resume it", every: SECONDS, refresh,
            description: "The active downloads with their progress and speed, read again every two seconds.",
            items: [
                { type: "status", id: "problem", label: "Not connected", icon: { symbol: "exclamationmark.triangle" }, when: () => problem !== "", get: () => problem },
                {
                    type: "status", id: "speed", label: "Downloading", icon: { symbol: "arrow.down.circle" }, when: () => problem === "",
                    get: () => downloading().length ? `${downloading().length} · ${sizeOf(downloading().reduce((sum, each) => sum + each.downloadSpeed, 0))}/s` : "Nothing",
                },
                {
                    type: "each", id: "pauseOrResume", entries: () => torrents, key: ({ id }) => id, label: ({ name }) => name, value: describe,
                    icon: ({ isPaused, progress }) => ({ symbol: isPaused ? "pause.fill" : progress < 1 ? "arrow.down" : "arrow.up" }), run: pauseOrResume,
                },
                {
                    type: "choice", id: "show", label: "Show", icon: { symbol: "line.3.horizontal.decrease" }, when: () => problem === "", get: () => show, format: (filter) => SHOW[filter],
                    options: () => Object.entries(SHOW).map(([value, label]) => ({ label, value, key: value })), set: (filter) => { show = filter; return refresh() },
                },
            ],
        },
    }
}

module.exports = { plugin, describe }
