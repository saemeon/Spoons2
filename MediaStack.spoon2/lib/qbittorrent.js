// qBittorrent: its torrents, and pause and resume. It needs version 5, where the names of these two
// commands are `stop` and `start`; a key needs 5.2.

"use strict"

const { createService } = require("./service.js")

// What qBittorrent gives as the time left when it does not know.
const UNKNOWN_ETA = 8640000

/** The states of qBittorrent in our words. */
const STATES = {
    allocating: "preparing", metaDL: "preparing", forcedMetaDL: "preparing",
    downloading: "downloading", forcedDL: "downloading", stalledDL: "waiting", queuedDL: "queued", stoppedDL: "paused",
    uploading: "seeding", forcedUP: "seeding", stalledUP: "seeding", queuedUP: "seeding", stoppedUP: "finished",
    checkingDL: "checking", checkingUP: "checking", checkingResumeData: "checking", moving: "moving",
    error: "error", missingFiles: "missingFiles",
}
const PAUSED = ["paused", "finished"]
const FILTERS = ["all", "downloading", "active", "stopped", "completed", "errored"]

function torrent({ hash, name, state, progress = 0, size = 0, dlspeed = 0, upspeed = 0, eta = UNKNOWN_ETA, category = "", magnet_uri: magnet = "" }) {
    const word = STATES[state] ?? "unknown"
    return {
        id: hash, name: name ?? hash, state: word, isPaused: PAUSED.includes(word), progress, size,
        downloadSpeed: dlspeed, uploadSpeed: upspeed, secondsLeft: eta < UNKNOWN_ETA && word === "downloading" ? eta : null, category, magnet,
    }
}

function createQbittorrent(options) {
    const service = createService({ name: "qBittorrent", keyName: "API key", headers: (key) => ({ Authorization: `Bearer ${key}` }) }, options)
    const tell = (command) => async ({ id }) => { await service.request(`/api/v2/torrents/${command}`, { form: { hashes: id } }) }

    return {
        async torrents(filter = "all") {
            if (!FILTERS.includes(filter)) throw new Error(`[MediaStack] qBittorrent has no filter "${filter}"`)
            const list = await service.read(`/api/v2/torrents/info?filter=${filter}&sort=added_on&reverse=true`, (content) => Array.isArray(content) ? content : undefined)
            return list.filter((each) => typeof each?.hash === "string").map(torrent)
        },
        pause: tell("stop"),
        resume: tell("start"),
        ...service.shared,
    }
}

module.exports = { createQbittorrent, FILTERS }
