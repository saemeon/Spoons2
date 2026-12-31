// Reads the keys of a button, such as ["⌘", "K"], as a hotkey. Pure.

"use strict"

/** @type {Record<string, string>} */
const MODIFIERS = {
    "⌘": "cmd", cmd: "cmd", command: "cmd", "⌥": "alt", alt: "alt", option: "alt",
    "⌃": "ctrl", ctrl: "ctrl", control: "ctrl", "⇧": "shift", shift: "shift",
}

/** @type {Record<string, string>} */
const KEYS = {
    "↩": "return", "⏎": "return", "⎋": "escape", "⇥": "tab", "␣": "space", "⌫": "delete", "⌦": "forwarddelete",
    "←": "left", "→": "right", "↑": "up", "↓": "down", "⇞": "pageup", "⇟": "pagedown", "↖": "home", "↘": "end",
}

/**
 * The hotkey, or null when it is none that we may take. A key without ⌘, ⌥ or ⌃ belongs to the
 * search field, unless it is a function key.
 * @param {any} keys
 * @returns {{ mods: string[], key: string } | null}
 */
function parse(keys) {
    if (!Array.isArray(keys) || !keys.every((name) => typeof name === "string")) return null
    const names = keys.map((name) => name.toLowerCase())
    const others = names.filter((name) => !Object.hasOwn(MODIFIERS, name))
    if (others.length !== 1) return null
    const key = KEYS[others[0]] ?? others[0]
    const given = names.map((name) => MODIFIERS[name])
    const mods = ["ctrl", "alt", "shift", "cmd"].filter((name) => given.includes(name))
    const ours = mods.some((name) => name !== "shift") || /^f\d+$/.test(key)
    return ours ? { mods, key } : null
}

module.exports = { parse }
