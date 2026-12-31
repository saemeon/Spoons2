// The protest sign of ScreenEffects, described as an object of RichChooser. The numbers are those
// of `placard` in ScreenEffects.spoon2/lib/kinds/things.js. Its 0, 0 is where the pole is held.

"use strict"

const HEIGHT = 46
const UP = 120       // from the hand to the middle of the board
const PIECES = 10

const SHADOW = { blur: 10, color: "#00000099", x: 4, y: 6 }
const SHADE = { color: "#00000040", x: 5, y: 7 }

const corners = (x, y, w, h) => [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]]

/** A board whose edges wave. It has the same number of points at each phase. */
function cloth(w, phase) {
    const edge = (y) => Array.from({ length: PIECES + 1 }, (_, index) => {
        const share = index / PIECES
        return [w * (share - 0.5), y + 5 * Math.sin(2 * Math.PI * (share - phase))]
    })
    return [...edge(-UP - HEIGHT / 2), ...edge(-UP + HEIGHT / 2).reverse()]
}

/**
 * @param {string} text
 * @param {{ color?: string, phase?: number, shadow?: object }} [more] With a `phase`, the board waves
 */
function sign(text, { color = "#fffaf0", phase, shadow } = {}) {
    const w = 24 + 17 * text.length
    return {
        w, h: UP + HEIGHT, shadow,
        layers: [
            { outline: corners(0, -UP / 2, 3, UP), fill: "#8a6238" },
            { outline: phase === undefined ? corners(0, -UP, w, HEIGHT) : cloth(w, phase), fill: color },
            { text, frame: { x: -w / 2, y: -UP - HEIGHT / 2, w, h: HEIGHT }, size: 27, color: "#222222", font: { textWeight: "bold", textDesign: "rounded" } },
        ],
    }
}

/** An object with a dark copy of its shapes below it: a shadow with a sharp edge. */
function shaded(thing, { color, x, y }) {
    const layers = thing.layers.filter((layer) => layer.outline).map((layer) => ({ ...layer, fill: color }))
    return { ...thing, layers: [{ object: { w: thing.w, h: thing.h, layers }, x, y }, ...thing.layers] }
}

module.exports = { sign, shaded, SHADOW, SHADE }
