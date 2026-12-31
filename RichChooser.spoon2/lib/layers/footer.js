// The footer: its slots in `footer` of the look, below a line, or in a box that floats over the list.

"use strict"

const { flat } = require("../drawing/objects.js")
const { framed } = require("../drawing/elements.js")
const { box, fill } = require("../drawing/shapes.js")
const { boxOf } = require("./marks.js")
const { drawSlots, edges } = require("./slots.js")

function footer(context) {
    const { geometry: { footer: frame }, state, look } = context
    if (!frame) return []
    const { slots, floating } = look.footer
    const behind = floating
        ? flat(framed(frame, boxOf(look.footer, frame.h, look)), frame)
        : [fill(box(frame.x, frame.y, frame.w, 1), look.colors.line)]
    const row = { ...state.footer, title: state.title, logo: state.logo }
    return [...behind, ...drawSlots(slots, { row, frame }, context, edges(slots, frame, look, look.rowPadding), "footer")]
}

module.exports = { footer }
