// Small objects of the shared core (see ../drawing/objects.js) that are drawn once and then moved as
// a picture, as texts that move hold Hammerspoon up.

"use strict"

const drawing = require("../drawing/elements.js")
const { box } = require("../drawing/shapes.js")

/** @typedef {import("../drawing/objects.js").Thing} Thing */

const LETTERS = { textWeight: "bold", textDesign: "rounded" }
// All emoji are drawn at this size, so that each is only drawn once, and then made smaller.
const GLYPH = 64
// The sides of the picture of an emoji, for each point of its size
const ROOM = 1.6

/**
 * A line of text in the middle of a width.
 * @param {string} text
 * @param {{ size: number, w: number, color: string }} style
 * @returns {Thing}
 */
const words = (text, { size, w, color }) => drawing.text(text, { w, height: 1.3 * size, size, color, align: "center", font: LETTERS })

/**
 * A board with a rim and a text on it.
 * @param {string} text
 * @param {{ w: number, h: number, radius: number, ground: string, rim?: string, width?: number, size: number, ink: string }} style `width` is that of the rim
 * @returns {Thing}
 */
function board(text, { w, h, radius, ground, rim, width = 0, size, ink }) {
    // The rim is a box of its own, as Hammerspoon draws the inside of a box over half of its edge.
    return { w, h, layers: [
        ...rim ? [{ box: box(0, 0, w, h), radius, fill: rim }] : [],
        { box: box(width, width, w - 2 * width, h - 2 * width), radius: radius - width, fill: ground },
        { text, frame: box(0, 0, w, h), size, color: ink, font: LETTERS },
    ] }
}

/**
 * An emoji.
 * @param {string} text
 * @returns {Thing}
 */
const glyph = (text) => drawing.text(text, { w: GLYPH * ROOM, height: GLYPH * ROOM, size: GLYPH, color: "#000000", align: "center" })

/** How much larger or smaller `glyph` has to be for a size. */
const glyphScale = (size) => size / GLYPH

module.exports = { words, board, glyph, glyphScale, LETTERS, ROOM }
