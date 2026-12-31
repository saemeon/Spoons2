// Draws the rows from the description in the look: `row.behind` for the whole row, and `row.slots`
// from left to right. Pure.

"use strict"

const { flat } = require("../drawing/objects.js")
const { framed } = require("../drawing/elements.js")
const { box, fill } = require("../drawing/shapes.js")
const { sizeOf, colorOf } = require("./marks.js")
const { applies, drawSlots } = require("./slots.js")

const SELECTED = { text: "selectedText", dim: "selectedDim", match: "selectedMatch", accent: "selectedMatch" }

/** The look for what is on the highlight: with the colours that it has for that. */
function onHighlight(look) {
    const own = Object.entries(SELECTED).filter(([, name]) => look.colors[name]).map(([name, selected]) => [name, look.colors[selected]])
    return own.length ? { ...look, colors: { ...look.colors, ...Object.fromEntries(own) } } : look
}

function drawBehind(mark, place, { look }) {
    if (!applies(mark, place)) return []
    const { frame } = place
    return mark.line
        ? [fill(box(frame.x, frame.y - 0.5, frame.w, 1), colorOf(mark.line, look))]
        : flat(framed(frame, { fill: colorOf(mark.fill, look), radius: sizeOf(mark.radius ?? 0, look) }), frame)
}

function drawRow(place, context) {
    const { look: { row, rowPadding }, guard } = context
    const { frame } = place
    const ends = { left: frame.x + rowPadding, right: frame.x + frame.w - rowPadding }
    return [
        ...row.behind.flatMap((mark) => guard("row", () => drawBehind(mark, place, context), [])),
        ...drawSlots(row.slots, place, place.selected ? { ...context, look: onHighlight(context.look) } : context, ends, "row"),
    ]
}

const rows = Object.assign((context) => context.geometry.rows.flatMap((place) => drawRow(place, context)), { area: "list" })

module.exports = { rows }
