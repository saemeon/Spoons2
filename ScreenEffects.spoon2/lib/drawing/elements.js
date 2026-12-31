// A copy. Change drawing/elements.js and run `npm run drawing`.
// Ready-made objects that more than one Spoon uses. Each is a function with settings for its look,
// and knows its size, but not where it goes. Pure.

"use strict"

const { box, lineHeight, oneLine } = require("./shapes.js")

/** @typedef {import("./objects.js").Thing} Thing */
/** @typedef {{ w: number, h: number }} Size */
/** @typedef {(text: string, font: object) => number} Width Measures a text on one line */

/** The place of a thing across a row or a column. */
const ALIGNED = { start: () => 0, center: (room) => room / 2, end: (room) => room }

/**
 * Things in one line, as one object.
 * @param {Thing[]} things
 * @param {"w" | "h"} along
 * @param {number} gap
 * @param {"start" | "center" | "end"} align
 * @returns {Thing}
 */
function packed(things, along, gap, align) {
    const across = along === "w" ? "h" : "w"
    const widest = Math.max(0, ...things.map((thing) => thing[across]))
    let at = 0
    const layers = things.map((object) => {
        const side = ALIGNED[align](widest - object[across])
        const layer = along === "w" ? { object, x: at, y: side } : { object, x: side, y: at }
        at += object[along] + gap
        return layer
    })
    const long = Math.max(0, at - gap)
    return along === "w" ? { w: long, h: widest, layers } : { w: widest, h: long, layers }
}

/**
 * Things side by side as one object.
 * @param {Thing[]} things
 * @param {{ gap?: number, align?: "start" | "center" | "end" }} [style] `align` is their place in the height
 */
const row = (things, { gap = 0, align = "center" } = {}) => packed(things, "w", gap, align)

/**
 * Things one below the other as one object.
 * @param {Thing[]} things
 * @param {{ gap?: number, align?: "start" | "center" | "end" }} [style] `align` is their place in the width
 */
const column = (things, { gap = 0, align = "start" } = {}) => packed(things, "h", gap, align)

/**
 * A box: a panel with its shadow, a tile, a highlight, the frame around a field. Around an object it
 * is as large as the object and the `padding` at each side.
 * @param {Size | Thing} content
 * @param {{ fill?: any, radius?: number, border?: string | null, borderWidth?: number, shadow?: import("./objects.js").Shadow, padding?: number | { x: number, y: number } }} style
 * @returns {Thing}
 */
function framed(content, { padding = 0, ...style }) {
    if (!("layers" in content)) return { w: content.w, h: content.h, layers: [{ box: box(0, 0, content.w, content.h), ...style }] }
    const { x, y } = typeof padding === "number" ? { x: padding, y: padding } : padding
    const [w, h] = [content.w + 2 * x, content.h + 2 * y]
    return { w, h, layers: [{ box: box(0, 0, w, h), ...style }, { object: content, x, y }] }
}

// A text that is given exactly its width can lose its last letter, so its frame has a point to spare.
const SPARE = 1

/**
 * One line of text. It is as wide as it needs, or has the width `w` and is cut off where it does not
 * fit. It is in the middle of the `height`, which is that of a line without one.
 * @param {string} value
 * @param {{ size: number, color: string, w?: number, height?: number, align?: "left" | "center" | "right", font?: object }} style
 * @param {Width} [width] Not needed with a `w`
 * @returns {Thing}
 */
function text(value, { size, w, height = lineHeight(size), align = "left", font, ...style }, width) {
    const wide = w ?? width(oneLine(value), { textSize: size, ...font }) + SPARE
    return { w: wide, h: height, layers: [{ text: value, frame: box(0, 0, wide, height), size, align, font, ...style }] }
}

/** `text` with its size apart. Only RichChooser uses it, until it takes `text`; it is not in the entry. */
const line = (value, { w, h }, style) => text(value, { w, height: h, ...style })

/** How strong an icon is drawn that cannot be used now. */
const FAINT = 0.4

/**
 * An icon.
 * @param {any} image
 * @param {Size} size
 * @param {number} [alpha] How strong it is drawn, such as `FAINT`
 * @returns {Thing}
 */
const icon = (image, { w, h }, alpha = 1) => ({ w, h, layers: [{ image, frame: box(0, 0, w, h), alpha }] })

/**
 * A key cap, or any other short text in a box. It is as wide as its text and the `padding` at both
 * sides, but not narrower than high. With a `w` it has that width, and nothing is measured.
 * @param {string} value
 * @param {{ size: number, height: number, color: string, w?: number, padding?: number, font?: object, radius?: number, fill?: any, border?: string | null, borderWidth?: number }} style
 * @param {Width} [width]
 * @returns {Thing}
 */
function keycap(value, { size, height, color, w, padding = 0, font, ...style }, width) {
    const wide = w ?? Math.max(height, width(value, { textSize: size, ...font }) + 2 * padding)
    const frame = box(0, 0, wide, height)
    return { w: wide, h: height, layers: [{ box: frame, ...style }, { text: value, frame, size, color, font }] }
}

module.exports = { framed, text, line, icon, keycap, FAINT, row, column, SPARE }
