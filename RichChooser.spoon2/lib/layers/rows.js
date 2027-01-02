// Draws the rows from the description in the look: `row.behind` for the whole row, and `row.slots`
// from left to right. Pure.

"use strict"

const { flat } = require("../drawing/objects.js")
const { framed } = require("../drawing/elements.js")
const { onHighlight } = require("../drawing/layers.js")
const { box, fill } = require("../drawing/shapes.js")
const { make, sizeOf, colorOf } = require("./marks.js")
const { applies, drawSlots } = require("./slots.js")

// How far the checkbox of a tile is from its corner.
const CORNER = 6

function drawBehind(mark, place, { look }) {
    if (!applies(mark, place)) return []
    const { frame } = place
    return mark.line
        ? [fill(box(frame.x, frame.y - 0.5, frame.w, 1), colorOf(mark.line, look))]
        : flat(framed(frame, { fill: colorOf(mark.fill, look), radius: sizeOf(mark.radius ?? 0, look) }), frame)
}

/** Whether a layout says itself where the checkbox goes. */
const placesCheckbox = (slots) => slots.some((slot) => slot.checkbox || slot.first?.some((mark) => mark.checkbox) || slot.lines?.flat().some((mark) => mark.checkbox))

/** The slots, with the checkbox before them, and what is drawn over them: that of a tile is in its corner. */
function withCheckbox(place, context) {
    const { look: { row: { slots }, columns, checkbox }, guard } = context
    if (typeof place.row.checked !== "boolean" || placesCheckbox(slots)) return { slots, over: [] }
    const mark = { checkbox: "checked", gap: checkbox.gap }
    if (!(columns > 1)) return { slots: [mark, ...slots], over: [] }
    const { x, y } = place.frame
    const piece = make(mark, place, context)
    return { slots, over: guard("row", () => piece.draw(box(x + CORNER, y + CORNER, piece.w, piece.h)), []) }
}

/** The place with the key that picks the row, in place of those of its own. */
const numbered = (place) => place.index < 10 && place.row.enabled !== false ? { ...place, row: { ...place.row, keys: [`⌘${(place.index + 1) % 10}`] } } : place

function drawRow(place, given) {
    const context = place.selected ? { ...given, look: onHighlight(given.look) } : given
    const { look: { row, rowPadding }, guard } = given
    const { frame } = place
    const ends = { left: frame.x + rowPadding, right: frame.x + frame.w - rowPadding }
    const { slots, over } = withCheckbox(place, context)
    return [
        ...row.behind.flatMap((mark) => guard("row", () => drawBehind(mark, place, given), [])),
        ...drawSlots(slots, place, context, ends, "row"),
        ...over,
    ]
}

const rows = Object.assign((context) => context.geometry.rows.flatMap((place) => drawRow(context.state.rowKeys ? numbered(place) : place, context)), { area: "list" })

module.exports = { rows }
