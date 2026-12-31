// A copy. Change drawing/shapes.js and run `npm run drawing`.
// The smallest parts: frames, and the canvas elements of a rectangle and a text. Pure.

"use strict"

/** @typedef {{ x: number, y: number, w: number, h: number }} Frame */

const box = (x, y, w, h) => ({ x, y, w, h })

/** A frame with less room at its left and right. */
const inset = (frame, left, right = left) => box(frame.x + left, frame.y, frame.w - left - right, frame.h)

/** A filled rectangle. A list of colours is a gradient from left to right. */
const fill = (frame, color, radius = 0) => ({
    type: "rectangle", action: "fill", frame, roundedRectRadii: radius,
    ...Array.isArray(color) ? { fillGradient: "linear", fillGradientColors: color } : { fillColor: color },
})

/** A text without line breaks. It keeps its length, so that places in it stay right. */
const oneLine = (value) => String(value).replace(/[\r\n\t\u2028\u2029]/g, " ")

// The height of a line of the system font. A canvas draws text at the top of its frame, so a
// higher frame would lift it.
const lineHeight = (size) => Math.ceil(size * 1.2)

/** One line of text, centred on the height of `frame`. */
function text(value, frame, size, color, more = {}) {
    const h = lineHeight(size)
    return {
        type: "text", text: oneLine(value), textSize: size, textColor: color, textAlignment: "left", textLineBreak: "truncateTail",
        frame: box(frame.x, frame.y + (frame.h - h) / 2, frame.w, h), ...more,
    }
}

module.exports = { box, inset, fill, text, lineHeight, oneLine }
