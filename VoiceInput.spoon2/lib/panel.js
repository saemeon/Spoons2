// How the built-in display looks: its place on the screen, and its elements for a state. Pure.

"use strict"

const { flat } = require("./drawing/objects.js")
const { framed, text } = require("./drawing/elements.js")

const WIDTH = 560
const HEIGHT = 64
const FROM_EDGE = 120
// The room around the panel for its shadow.
const MARGIN = 40
const RADIUS = 14
const SHADOW = 22
const DOT = 12
const DOT_LEFT = 22
const TEXT_SIZE = 20
const TEXT_LEFT = 50
const TEXT_RIGHT = 20
// That of macOS for a microphone or a recording that is on, in each theme.
const RED = "#FF453A"

/**
 * The frame of the canvas: the panel is in the middle, near the lower edge, with the margin around it.
 * @param {{ x: number, y: number, w: number, h: number }} screen
 */
function frameOn(screen) {
    return {
        x: screen.x + (screen.w - WIDTH) / 2 - MARGIN,
        y: screen.y + screen.h - HEIGHT - FROM_EDGE - MARGIN,
        w: WIDTH + 2 * MARGIN,
        h: HEIGHT + 2 * MARGIN,
    }
}

/** What is written before something was heard. */
const waitingText = (phase) => phase === "listening" ? "Speak now" : "…"

/**
 * The canvas elements: the panel, the dot and the text. The dot is red only while the microphone is on.
 * @param {{ phase: string, text: string }} state
 * @param {Record<string, any>} colors Those of a theme
 * @returns {any[]}
 */
function draw({ phase, text: heard }, colors) {
    const at = (x, y) => ({ x: MARGIN + x, y: MARGIN + y })
    const panel = framed({ w: WIDTH, h: HEIGHT }, {
        fill: colors.background, radius: RADIUS, border: colors.border, borderWidth: 1,
        shadow: { blur: SHADOW, color: colors.shadow, x: 0, y: SHADOW / 3 },
    })
    const dot = framed({ w: DOT, h: DOT }, { fill: phase === "listening" ? RED : colors.dim, radius: DOT / 2 })
    const words = text(heard || waitingText(phase), {
        w: WIDTH - TEXT_LEFT - TEXT_RIGHT, height: HEIGHT, size: TEXT_SIZE, color: heard ? colors.text : colors.dim,
        // The newest words are at the end, so a long text loses its beginning.
        font: { textLineBreak: "truncateHead" },
    })
    return [...flat(panel, at(0, 0)), ...flat(dot, at(DOT_LEFT, (HEIGHT - DOT) / 2)), ...flat(words, at(TEXT_LEFT, 0))]
}

module.exports = { frameOn, draw }
