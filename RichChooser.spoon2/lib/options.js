// Checks the options of `create()`, so that a misspelt name is an error and not a silence.

"use strict"

const { parse } = require("./shortcut.js")

/** @type {Record<string, string[]>} */
const TYPES = {
    layout: ["string", "object"],
    theme: ["string", "object"],
    appearance: ["string"],
    layers: ["array"],
    title: ["string"],
    logo: ["object"],
    placeholder: ["string"],
    empty: ["string"],
    rows: ["function", "array"],
    hint: ["function"],
    takesTab: ["boolean"],
    rowKeys: ["boolean"],
    chips: ["function"],
    footer: ["function", "object"],
    fieldButtons: ["array"],
    actions: ["function"],
    actionsButton: ["object"],
    screen: ["function"],
    over: ["object"],
    wrap: ["boolean"],
    stayOpenWhenEmpty: ["boolean"],
    scrollSpeed: ["number"],
    onPick: ["function"],
    onCheck: ["function"],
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
    if (typeof options !== "object") throw new Error("RichChooser: the options must be an object, such as { layout, theme }")
    if ("look" in options) throw new Error('RichChooser: the option "look" is now two: "layout" for the sizes and the parts, and "theme" for the colours')
    for (const [name, value] of Object.entries(options)) {
        const allowed = TYPES[name]
        if (!allowed) throw new Error(`RichChooser: there is no option "${name}". There are: ${Object.keys(TYPES).join(", ")}`)
        if (value === undefined || value === null) continue
        if (!allowed.includes(typeOf(value))) throw new Error(`RichChooser: the option "${name}" must be: ${allowed.join(" or ")}`)
    }
    if (options.appearance && !["light", "dark"].includes(options.appearance)) {
        throw new Error('RichChooser: the option "appearance" must be "light" or "dark"')
    }
    if (options.scrollSpeed !== undefined && options.scrollSpeed !== null && !(options.scrollSpeed > 0 && options.scrollSpeed < Infinity)) {
        throw new Error('RichChooser: the option "scrollSpeed" must be more than 0')
    }
    const { label, keys } = options.actionsButton ?? {}
    if (label !== undefined && typeof label !== "string") throw new Error('RichChooser: "label" of "actionsButton" must be a text')
    if (keys !== undefined && !(Array.isArray(keys) && !keys.length) && !parse(keys)) {
        throw new Error('RichChooser: "keys" of "actionsButton" must be one key with ⌘, ⌥ or ⌃, a function key, or an empty list')
    }
}

module.exports = { check }
