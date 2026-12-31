// Objects that are made of others: a button. Only RichChooser uses it; one that a second Spoon needs
// belongs in drawing/elements.js. Pure.

"use strict"

const { keycap: cap, row, text } = require("../drawing/elements.js")
const { box } = require("../drawing/shapes.js")

/** @typedef {import("../drawing/objects.js").Thing} Thing */

/**
 * An icon, a text and key caps in a box. With only an icon it is at least as wide as high.
 * @param {string} value
 * @param {string[]} keys
 * @param {any} style As for `keycap` in elements.js, with the `gap` between the parts, and the style of the key caps in `keycap`
 * @param {(text: string, font: object) => number} width
 * @param {Thing | null} [picture] The icon
 * @returns {Thing}
 */
function button(value, keys, { size, height, padding, gap, color, font, keycap, ...style }, width, picture = null) {
    /** @type {Thing[]} */
    const parts = []
    if (picture) parts.push(picture)
    if (value) parts.push(text(value, { size, height, color, font }, width))
    if (keys.length) parts.push(row(keys.map((key) => cap(key, keycap, width)), { gap: keycap.gap }))
    const inside = row(parts, { gap })
    const w = Math.max(picture && parts.length === 1 ? height : 0, inside.w + 2 * padding)
    return { w, h: height, layers: [{ box: box(0, 0, w, height), ...style }, { object: inside, x: (w - inside.w) / 2, y: (height - inside.h) / 2 }] }
}

module.exports = { button }
