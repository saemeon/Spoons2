/**
 * ## Before you start
 *
 * - Set the address of each service that you have, such as `"plex.address": "http://localhost:32400"`. For the key of a service, run its command Set Token… or Set API Key…: it is kept in the macOS Keychain.
 *
 * ## How to use it
 *
 * | You type | What you get |
 * | --- | --- |
 * | `watch ` and a title | Its page in Plex, for a series that of the next episode |
 * | `plex ` | What is playing on your server |
 * | `qbittorrent ` | The downloads with their speed. Pick one to pause or resume it |
 * | `radarr `, `sonarr ` | What is downloading, what comes next and what is missing. Type a title to see whether you have it, or to add it |
 *
 * On an IMDb page, `cmd+.` finds the title in Radarr or Sonarr.
 */

// What the four plugins for the launcher Command Layer share: the setting for the address, the
// command for the key, and texts.

"use strict"

function sizeOf(bytes) {
    const units = ["B", "kB", "MB", "GB", "TB"]
    const at = Math.min(units.length - 1, Math.max(0, Math.floor(Math.log10(Math.max(bytes, 1)) / 3)))
    const value = bytes / 1000 ** at
    return `${at && value < 10 ? value.toFixed(1) : Math.round(value)} ${units[at]}`
}

function timeLeft(seconds) {
    if (seconds < 60) return "less than a minute left"
    const minutes = Math.round(seconds / 60)
    if (minutes < 60) return `${minutes} min left`
    const hours = Math.floor(minutes / 60)
    return hours < 48 ? `${hours} h ${minutes % 60} min left` : `${Math.round(hours / 24)} days left`
}

/** Not 100 % while something is missing. */
const percent = (progress) => `${Math.floor(progress * 100)} %`

/** "Today", "Friday" or "14 Jan", with the year when it is another one. */
function dayOf(date, now = new Date()) {
    const midnight = (day) => new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime()
    // Rounded, since a day with a change of the clocks has 23 or 25 hours.
    const days = Math.round((midnight(date) - midnight(now)) / 86_400_000)
    if (days >= -1 && days <= 1) return ["Yesterday", "Today", "Tomorrow"][days + 1]
    if (days > 1 && days < 7) return date.toLocaleDateString("en-GB", { weekday: "long" })
    return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(date.getFullYear() === now.getFullYear() ? {} : { year: "numeric" }) })
}

const line = (...parts) => parts.filter(Boolean).join(" · ")

/**
 * What a plugin has because it is about a service with an address and a key.
 * @param {any} cl What the launcher gives a plugin
 * @param {{ name: string, displayName: string, port: number, keyTitle: string, keyCommand: string }} about
 * @param {() => { isOn: () => boolean, askKey: () => Promise<boolean> }} service
 */
function common(cl, { name, displayName, port, keyTitle, keyCommand }, service) {
    const address = () => cl.setting("address").trim().replace(/\/+$/, "")

    /** What went wrong, and what the person can do about it here. */
    function textOf({ code, message }) {
        if (code === "off" && !address()) return `Set the address of ${displayName} in the settings first`
        return code === "noKey" ? `${message}: run Set ${keyTitle}…` : message
    }

    /** Runs what a pick does, and says what went wrong. */
    async function attempt(work) {
        try { return await work() } catch (error) { cl.alert(textOf(error)); return undefined }
    }

    const page = (url) => ({ command: "browser.open", args: { page: { kind: "url", id: url, url, label: url } } })

    return {
        address, textOf, attempt, page,
        open: (url) => cl.executeCommand("browser.open", page(url).args),
        configuration: {
            address: { type: "string", format: "uri", default: "", description: `Where your ${displayName} is, such as http://localhost:${port}. The ${keyTitle} is not kept here but in the macOS Keychain, by the command Set ${keyTitle}….` },
        },
        keyCommand: {
            id: `${name}.${keyCommand}`, title: `Set ${keyTitle}…`, category: displayName, icon: { symbol: "key" }, when: `${name}Address`,
            run: () => attempt(async () => { if (await service().askKey()) { cl.alert(`The ${keyTitle} of ${displayName} is saved`); cl.invalidate() } }),
        },
        context: { [`${name}Address`]: () => address() !== "" },
    }
}

module.exports = { common, sizeOf, timeLeft, percent, dayOf, line }
