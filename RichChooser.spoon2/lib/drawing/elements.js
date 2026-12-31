// A copy. Change drawing/elements.js and run `npm run drawing`.
// Ready-made objects that more than one Spoon uses. Each is a function with settings for its look,
// and knows its size, but not where it goes. Pure.

"use strict"

const { box } = require("./shapes.js")

/** @typedef {import("./objects.js").Thing} Thing */
/** @typedef {{ w: number, h: number }} Size */
/** @typedef {(text: string, font: object) => number} Width Measures a text on one line */

/**
 * A box: a panel with its shadow, a tile, a highlight, the frame around a field.
 * @param {Size} size
 * @param {{ fill?: any, radius?: number, border?: string | null, borderWidth?: number, shadow?: import("./objects.js").Shadow }} style
 * @returns {Thing}
 */
const framed = ({ w, h }, style) => ({ w, h, layers: [{ box: box(0, 0, w, h), ...style }] })

/**
 * One line of text, in the middle of the height, and cut off where it does not fit.
 * @param {string} text
 * @param {Size} size
 * @param {{ size: number, color: string, align?: "left" | "center" | "right", font?: object }} style
 * @returns {Thing}
 */
const line = (text, { w, h }, { align = "left", ...style }) => ({ w, h, layers: [{ text, frame: box(0, 0, w, h), align, ...style }] })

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
 * @param {string} text
 * @param {{ size: number, height: number, color: string, w?: number, padding?: number, font?: object, radius?: number, fill?: any, border?: string | null, borderWidth?: number }} style
 * @param {Width} [width]
 * @returns {Thing}
 */
function keycap(text, { size, height, color, w, padding = 0, font, ...style }, width) {
    const wide = w ?? Math.max(height, width(text, { textSize: size, ...font }) + 2 * padding)
    const frame = box(0, 0, wide, height)
    return { w: wide, h: height, layers: [{ box: frame, ...style }, { text, frame, size, color, font }] }
}

module.exports = { framed, line, icon, keycap, FAINT }
