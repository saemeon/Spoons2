// What is drawn around and behind the search field. The native field is transparent and lies
// above the canvas, so all of this is behind its text.

"use strict"

const { box, inset, fill, text } = require("./shapes.js")

/** Where the text of the field is. */
const textFrame = ({ geometry: { field }, look }) => inset(field, look.fieldPadding)

/** The frame around the field. */
function fieldBox({ geometry: { field }, look }) {
    return [{
        ...fill(box(field.x + look.inset, field.y + 4, field.w - 2 * look.inset, field.h - 8), look.colors.field, look.fieldRadius),
        action: "strokeAndFill",
        strokeColor: look.colors.accent,
        strokeWidth: 1,
    }]
}

function placeholder(context) {
    const { state, look } = context
    return state.text || !state.placeholder ? [] : [text(state.placeholder, textFrame(context), look.fieldSize, look.colors.dim)]
}

/** The rest of a completion, right behind the text. */
function hint(context) {
    const { state, look, width } = context
    if (!state.hint) return []
    const frame = textFrame(context)
    const typed = width(state.text, { textSize: look.fieldSize })
    const room = frame.w - typed
    // A text longer than the field is scrolled by it, and then nobody knows where it ends.
    if (room < look.fieldSize * 2) return []
    return [text(state.hint, box(frame.x + typed, frame.y, room, frame.h), look.fieldSize, look.colors.hint)]
}

/** A tint behind parts of the text. */
function chips(context) {
    const { state, look, width } = context
    const font = { textSize: look.fieldSize }
    const frame = textFrame(context)
    if (width(state.text, font) > frame.w) return []
    const h = look.fieldSize * 1.5
    return state.chips
        .filter(({ from, to }) => from >= 0 && to > from && to <= state.text.length)
        .map(({ from, to, color }) => {
            const left = width(state.text.slice(0, from), font)
            const w = width(state.text.slice(from, to), font)
            return fill(box(frame.x + left - 3, frame.y + (frame.h - h) / 2, w + 6, h), color ?? look.colors.chip, 4)
        })
}

module.exports = { fieldBox, placeholder, hint, chips }
