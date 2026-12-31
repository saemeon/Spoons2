// Checks the options of `create()`, so that a misspelt name is an error and not a silence.

"use strict"

/** @type {Record<string, string[]>} */
const TYPES = {
    look: ["string", "object"],
    appearance: ["string"],
    layers: ["array"],
    title: ["string"],
    logo: ["object"],
    placeholder: ["string"],
    empty: ["string"],
    rows: ["function", "array"],
    hint: ["function"],
    chips: ["function"],
    footer: ["function", "object"],
    actions: ["function"],
    screen: ["function"],
    onPick: ["function"],
    onDismiss: ["function"],
    onHighlight: ["function"],
    onButton: ["function"],
    onAction: ["function"],
}

const typeOf = (value) => Array.isArray(value) ? "array" : typeof value

/**
 * Throws when an option is unknown or of the wrong type.
 * @param {Record<string, any>} options
 */
function check(options) {
    for (const [name, value] of Object.entries(options)) {
        const allowed = TYPES[name]
        if (!allowed) throw new Error(`RichChooser: there is no option "${name}". There are: ${Object.keys(TYPES).join(", ")}`)
        if (value === undefined || value === null) continue
        if (!allowed.includes(typeOf(value))) throw new Error(`RichChooser: the option "${name}" must be: ${allowed.join(" or ")}`)
    }
    if (options.appearance && !["light", "dark"].includes(options.appearance)) {
        throw new Error('RichChooser: the option "appearance" must be "light" or "dark"')
    }
}

module.exports = { check }
