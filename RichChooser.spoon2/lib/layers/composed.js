// Objects that are made of others: some side by side, and a button. Only RichChooser uses them; one
// that a second Spoon needs belongs in drawing/elements.js. Pure.

"use strict"

const { keycap: cap } = require("../drawing/elements.js")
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
 * @param {any} style As for `keycap` in elements.js, with the `gap` before the key caps, and their own style in `keycap`
 * @param {(text: string, font: object) => number} width
 * @param {Thing | null} [picture] The icon
 * @returns {Thing}
 */
function button(value, keys, { size, height, padding, gap, color, font, keycap, ...style }, width, picture = null) {
    if (picture && !value && !keys.length) {
        const w = Math.max(height, picture.w + 2 * padding)
        return { w, h: height, layers: [{ box: box(0, 0, w, height), ...style }, { object: picture, x: (w - picture.w) / 2, y: (height - picture.h) / 2 }] }
    }
    const caps = beside(keys.map((key) => cap(key, keycap, width)), keycap.gap)
    const before = padding + (picture ? picture.w + gap : 0)
    // A text that is given exactly its width can lose its last letter.
    const text = width(value, { textSize: size, ...font }) + 1
    const w = before + text + (keys.length ? gap + caps.w : 0) + padding
    return {
        w, h: height,
        layers: [
            { box: box(0, 0, w, height), ...style },
            ...picture ? [{ object: picture, x: padding, y: (height - picture.h) / 2 }] : [],
            { object: caps, x: w - padding - caps.w, y: (height - caps.h) / 2 },
            { text: value, frame: box(before, 0, text, height), size, color, font, align: "left" },
        ],
    }
}

module.exports = { beside, button }
