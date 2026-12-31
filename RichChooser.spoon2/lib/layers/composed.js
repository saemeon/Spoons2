// Objects that are made of others: some side by side, and a button. Only RichChooser uses them; one
// that a second Spoon needs belongs in drawing/elements.js. Pure.

"use strict"

const { keycap: cap, line } = require("../drawing/elements.js")
const { box } = require("../drawing/shapes.js")

/** @typedef {import("../drawing/objects.js").Thing} Thing */

/** Some objects side by side as one. @param {Thing[]} things @param {number} gap @returns {Thing} */
function beside(things, gap) {
    let x = 0
    const layers = things.map((object) => {
        const layer = { object, x, y: 0 }
        x += object.w + gap
        return layer
    })
    return { w: Math.max(0, x - gap), h: Math.max(0, ...things.map(({ h }) => h)), layers }
}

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
    // A text that is given exactly its width can lose its last letter.
    if (value) parts.push(line(value, { w: width(value, { textSize: size, ...font }) + 1, h: height }, { size, color, font }))
    if (keys.length) parts.push(beside(keys.map((key) => cap(key, keycap, width)), keycap.gap))
    const inner = beside(parts, gap)
    const w = Math.max(picture && parts.length === 1 ? height : 0, inner.w + 2 * padding)
    let x = (w - inner.w) / 2
    const layers = parts.map((object) => {
        const layer = { object, x, y: (height - object.h) / 2 }
        x += object.w + gap
        return layer
    })
    return { w, h: height, layers: [{ box: box(0, 0, w, height), ...style }, ...layers] }
}

module.exports = { beside, button }
