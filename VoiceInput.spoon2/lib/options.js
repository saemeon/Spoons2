// Checks the options of `listen()`, so that a misspelt name is an error and not a silence.

"use strict"

/** @type {Record<string, string[]>} */
const OPTIONS = {
    languages: ["array"],
    silence: ["number", "function"],
    longest: ["number"],
    display: ["boolean", "function"],
    theme: ["string", "object"],
    words: ["array"],
    replace: ["object"],
    cleanUp: ["boolean", "function"],
    mute: ["boolean"],
    escape: ["boolean"],
    onText: ["function"],
    onResult: ["function"],
    onError: ["function"],
    onCancel: ["function"],
}

const DEFAULTS = {
    languages: ["en_US"], silence: 1.2, longest: 30, display: true, theme: "Amber", escape: true,
    words: [], replace: {}, cleanUp: false, mute: false,
}

/** Apple's limit for the words that a recogniser is told. */
const MOST_WORDS = 100

const isText = (value) => typeof value === "string" && value.trim() !== ""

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
    const { languages, silence, longest, words, replace } = options
    if (!languages.length || !languages.every((one) => typeof one === "string")) {
        throw new Error('VoiceInput: the option "languages" must be a list such as ["en_US"]')
    }
    if (typeof silence === "number" && !(silence >= 0)) throw new Error('VoiceInput: the option "silence" must be 0 or more')
    if (!(longest > 0)) throw new Error('VoiceInput: the option "longest" must be more than 0')
    if (!words.every(isText)) throw new Error('VoiceInput: the option "words" must be a list such as ["Zotero"]')
    if (words.length > MOST_WORDS) throw new Error(`VoiceInput: the option "words" takes ${MOST_WORDS} at most, and there are ${words.length}`)
    if (!Object.entries(replace).every(([heard, written]) => isText(heard) && typeof written === "string")) {
        throw new Error('VoiceInput: the option "replace" must have what is heard and what is written, such as { "cordo": "Quarto" }')
    }
    return options
}

module.exports = { readOptions }
