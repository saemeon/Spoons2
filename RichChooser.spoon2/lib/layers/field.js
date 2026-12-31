// What is drawn around and behind the search field. The native field is transparent and lies
// above the canvas, so all of this is behind its text.

"use strict"

const { flat } = require("../drawing/objects.js")
const { framed, text } = require("../drawing/elements.js")
const { box, inset, fill } = require("../drawing/shapes.js")
const { arrange, drawFound, edges } = require("./slots.js")

// The native field ends this far behind its text. A button must not be under it.
const OVERHANG = 16
// The room for the caret before the placeholder.
const CARET = 2

/** The slots beside the field with their places, and the room for its text. */
function lineOf(context) {
    const { geometry: { field }, state, look } = context
    const { slots } = look.field
    if (slots.length === 1) return { found: [], text: inset(field, look.fieldPadding) }
    const place = { row: { title: state.title, logo: state.logo, buttons: state.fieldButtons }, frame: field }
    const { found, left, right } = arrange(slots, place, context, edges(slots, field, look, look.fieldPadding - look.inset), "field")
    const end = slots.at(-1).input ? right : right - OVERHANG
    return { found, text: box(left, field.y, end - left, field.h) }
}

/** Where the text of the field is. */
const textFrame = (context) => context.fieldLine().text

/** What is beside the text: a logo, buttons. */
function fieldSlots(context) {
    return drawFound(context.fieldLine().found, context, "field")
}

/** The frame around the field. */
function fieldBox({ geometry: { field }, look }) {
    const size = { w: field.w - 2 * look.inset, h: field.h - 8 }
    return flat(framed(size, { fill: look.colors.field, radius: look.fieldRadius, border: look.colors.accent }), { x: field.x + look.inset, y: field.y + 4 })
}

function placeholder(context) {
    const { state, look } = context
    // The caret stands at the beginning, and would cover the first letter.
    const frame = inset(textFrame(context), CARET, 0)
    return state.text || !state.placeholder ? [] : flat(text(state.placeholder, { w: frame.w, height: frame.h, size: look.fieldSize, color: look.colors.dim }), frame)
}

/** The rest of a completion, right behind the text. */
function hint(context) {
    const { state, look, width } = context
    if (!state.hint) return []
    const frame = textFrame(context)
    const font = { textSize: look.fieldSize }
    // Where it is once Tab has taken it: two letters can stand closer together than each alone.
    const typed = width(state.text + state.hint, font) - width(state.hint, font)
    const room = frame.w - typed
    // A text longer than the field is scrolled by it, and then nobody knows where it ends.
    if (frame.w - width(state.text, font) < look.fieldSize * 2) return []
    return flat(text(state.hint, { w: room, height: frame.h, size: look.fieldSize, color: look.colors.hint }), { x: frame.x + typed, y: frame.y })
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

module.exports = { lineOf, layers: { fieldBox, fieldSlots, placeholder, hint, chips } }
