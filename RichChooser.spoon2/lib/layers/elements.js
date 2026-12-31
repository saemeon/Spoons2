// Ready-made objects that are used again and again: a label in a box, some of them side by side, a
// button. Each has settings for its look, and knows its size, but not where it goes. Pure.

"use strict"

const { box } = require("./shapes.js")

/** @typedef {import("./objects.js").Thing} Thing */
/** @typedef {(text: string, font: object) => number} Width Measures a text on one line */

/**
 * A short text in a box: a key cap, a badge.
 * @param {string} value
 * @param {any} style `size`, `height`, `padding`, `radius`, `fill`, `border`, `borderWidth`, `color` and `font`
 * @param {Width} width
 * @returns {Thing}
 */
function label(value, { size, height, padding, color, font, ...style }, width) {
    const w = Math.max(height, width(value, { textSize: size, ...font }) + 2 * padding)
    const frame = box(0, 0, w, height)
    return { w, h: height, layers: [{ box: frame, ...style }, { text: value, frame, size, color, font }] }
}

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
 * A text with key caps behind it, in a box.
 * @param {string} value
 * @param {string[]} keys
 * @param {any} style As for `label`, with the `gap` before the key caps, and their own style in `keycap`
 * @param {Width} width
 * @returns {Thing}
 */
function button(value, keys, { size, height, padding, gap, color, font, keycap, ...style }, width) {
    const caps = beside(keys.map((key) => label(key, keycap, width)), keycap.gap)
    // A text that is given exactly its width can lose its last letter.
    const text = width(value, { textSize: size, ...font }) + 1
    const w = padding + text + (keys.length ? gap + caps.w : 0) + padding
    return {
        w, h: height,
        layers: [
            { box: box(0, 0, w, height), ...style },
            { object: caps, x: w - padding - caps.w, y: (height - caps.h) / 2 },
            { text: value, frame: box(padding, 0, text, height), size, color, font, align: "left" },
        ],
    }
}

module.exports = { label, beside, button }
