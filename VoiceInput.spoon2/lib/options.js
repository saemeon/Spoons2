// Checks the options of `listen()`, so that a misspelt name is an error and not a silence.

"use strict"

/** @type {Record<string, string[]>} */
const OPTIONS = {
    languages: ["array"],
    silence: ["number", "function"],
    longest: ["number"],
    display: ["boolean", "function"],
    theme: ["string", "object"],
    escape: ["boolean"],
    onText: ["function"],
    onResult: ["function"],
    onError: ["function"],
    onCancel: ["function"],
}

const DEFAULTS = { languages: ["en_US"], silence: 1.2, longest: 30, display: true, theme: "Amber", escape: true }

const typeOf = (value) => Array.isArray(value) ? "array" : typeof value

/**
 * Gives the options with the defaults filled in. Throws when one is unknown or of the wrong type.
 * @param {Record<string, any>} given
 * @returns {Record<string, any>}
 */
function readOptions(given) {
    const options = { ...DEFAULTS }
    for (const [name, value] of Object.entries(given)) {
        const allowed = OPTIONS[name]
        if (!allowed) throw new Error(`VoiceInput: there is no option "${name}". There are: ${Object.keys(OPTIONS).join(", ")}`)
        if (value === undefined || value === null) continue
        if (!allowed.includes(typeOf(value))) throw new Error(`VoiceInput: the option "${name}" must be: ${allowed.join(" or ")}`)
        options[name] = value
    }
    const { languages, silence, longest } = options
    if (!languages.length || !languages.every((one) => typeof one === "string")) {
        throw new Error('VoiceInput: the option "languages" must be a list such as ["en_US"]')
    }
    if (typeof silence === "number" && !(silence >= 0)) throw new Error('VoiceInput: the option "silence" must be 0 or more')
    if (!(longest > 0)) throw new Error('VoiceInput: the option "longest" must be more than 0')
    return options
}

module.exports = { readOptions }
