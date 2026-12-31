// The services of one caller, with its addresses.

"use strict"

const { createPlex } = require("./plex.js")
const { createQbittorrent } = require("./qbittorrent.js")
const { createRadarr } = require("./radarr.js")
const { createSonarr } = require("./sonarr.js")

// A further service is a file of its own and a line here.
const SERVICES = { plex: createPlex, qbittorrent: createQbittorrent, radarr: createRadarr, sonarr: createSonarr }
const TIMEOUT = 5

function createClient(options = {}) {
    const { timeout = TIMEOUT, ...addresses } = options
    const unknown = Object.keys(addresses).filter((name) => !Object.hasOwn(SERVICES, name))
    if (unknown.length) throw new Error(`[MediaStack] unknown option: ${unknown.join(", ")}`)
    const service = (name) => ({ address: addresses[name] ?? "", timeout })
    return {
        plex: SERVICES.plex(service("plex")), qbittorrent: SERVICES.qbittorrent(service("qbittorrent")),
        radarr: SERVICES.radarr(service("radarr")), sonarr: SERVICES.sonarr(service("sonarr")),
    }
}

module.exports = { createClient }
