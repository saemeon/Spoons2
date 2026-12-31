// Checks the options of `create()` and `update()`, so that a misspelt name is an error and not a
// silence.

"use strict"

/** What `update()` can change. @type {Record<string, string[]>} */
const CONTENT = {
    title: ["string"],
    lines: ["array"],
    rows: ["array"],
}

/** @type {Record<string, string[]>} */
const OPTIONS = {
    ...CONTENT,
    layout: ["string", "object"],
    theme: ["string", "object"],
    appearance: ["string"],
    layers: ["array"],
    delay: ["number"],
    escape: ["boolean"],
    screen: ["function"],
    onPick: ["function"],
    onBack: ["function"],
    onDismiss: ["function"],
}

const typeOf = (value) => Array.isArray(value) ? "array" : typeof value

function check(given, types) {
    for (const [name, value] of Object.entries(given)) {
        const allowed = types[name]
        if (!allowed) throw new Error(`KeyPanel: there is no option "${name}". There are: ${Object.keys(types).join(", ")}`)
        if (value === undefined || value === null) continue
        if (!allowed.includes(typeOf(value))) throw new Error(`KeyPanel: the option "${name}" must be: ${allowed.join(" or ")}`)
    }
}

/**
 * Throws when an option is unknown or of the wrong type.
 * @param {Record<string, any>} options
 */
function checkOptions(options) {
    if (typeof options !== "object") throw new Error("KeyPanel: the options must be an object, such as { layout, theme }")
    if ("look" in options) throw new Error('KeyPanel: the option "look" is now two: "layout" for the sizes and the places, and "theme" for the colours')
    check(options, OPTIONS)
    if (options.appearance && !["light", "dark"].includes(options.appearance)) {
        throw new Error('KeyPanel: the option "appearance" must be "light" or "dark"')
    }
    if (options.delay && !(options.delay >= 0)) throw new Error('KeyPanel: the option "delay" must be 0 or more')
}

/**
 * Throws when `update()` cannot change one of these.
 * @param {Record<string, any>} content
 */
const checkContent = (content) => check(content, CONTENT)

module.exports = { checkOptions, checkContent }
