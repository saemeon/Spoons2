// The keys of the services, in Hammerspoon's own part of the macOS Keychain. The person types a key
// into a macOS dialog that hides it. It never goes to the console, a file or a program's arguments.

"use strict"

const { run } = require("./run.js")

const DIALOG = [
    "on run argv",
    "activate",
    "set answer to display dialog (item 1 of argv) with title (item 2 of argv) default answer \"\" with hidden answer buttons {\"Cancel\", \"Save\"} default button 2 cancel button 1",
    "return text returned of answer",
    "end run",
]

/**
 * The keys of one service, one for each address, so that another address never gets it.
 * @param {string} service Such as "MediaStack Plex"
 */
const createSecrets = (service) => ({
    /** @returns {Promise<string>} "" when there is none */
    async get(address) {
        return hs.keychain.isAvailable ? await hs.keychain.get(service, address) ?? "" : ""
    },

    /**
     * Asks the person for the key and keeps it.
     * @returns {Promise<boolean>} Whether a key was saved
     */
    async ask(address, question) {
        if (!hs.keychain.isAvailable) throw new Error("This copy of Hammerspoon cannot use the Keychain")
        const { code, output } = await run("/usr/bin/osascript", [...DIALOG.flatMap((line) => ["-e", line]), question, "MediaStack"])
        const key = output.trim()
        if (code !== 0 || !key) return false
        hs.keychain.set(service, address, key, { label: service })
        return true
    },

    /** @returns {boolean} Whether there was one */
    remove: (address) => hs.keychain.isAvailable && hs.keychain.remove(service, address),
})

module.exports = { createSecrets }
