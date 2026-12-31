// Draws the rows from the description in the look: `row.behind` for the whole row, and `row.slots`
// from left to right. The slot with `lines` takes the room that the others leave. Pure.

"use strict"

const { flat } = require("../drawing/objects.js")
const { framed } = require("../drawing/elements.js")
const { box, fill } = require("../drawing/shapes.js")
const { kindOf, sizeOf, colorOf, heightOf } = require("./marks.js")

/** The states of a row that a mark can ask for in `when`. */
const STATES = {
    selected: ({ selected }) => selected,
    // Under the mouse; the highlight goes before it.
    hovered: ({ hovered, selected }) => hovered && !selected,
    starts: ({ starts }) => starts,
    // Begins a section, but not the first of the list.
    divides: ({ starts, index }) => starts && index > 0,
}

const applies = ({ when }, place) => when === undefined || (typeof when === "function" ? when(place.row, place) : STATES[when](place))

/** The mark of a slot that has something to draw. Of several in `first` it is the first one. */
function markIn(slot, place, context) {
    for (const mark of slot.first ?? [slot]) {
        if (!applies(mark, place)) continue
        const w = kindOf(mark).width(mark, place, context)
        if (w > 0) return { mark, w }
    }
    return null
}

function drawBehind(mark, place, { look }) {
    if (!applies(mark, place)) return []
    const { frame } = place
    return mark.line
        ? [fill(box(frame.x, frame.y - 0.5, frame.w, 1), colorOf(mark.line, look))]
        : flat(framed(frame, { fill: colorOf(mark.fill, look), radius: sizeOf(mark.radius ?? 0, look) }), frame)
}

/** The lines of a slot, one below the other, centred on the height of the row. */
function drawLines(lines, place, left, right, context) {
    const { look } = context
    const shown = lines
        .map((marks) => marks.filter((mark) => applies(mark, place)).map((mark) => ({ mark, w: kindOf(mark).width(mark, place, context) })))
        .filter((marks) => marks.some(({ w }) => w > 0))
    const heights = shown.map((marks) => Math.max(...marks.map(({ mark }) => heightOf(mark, look))))
    let y = place.frame.y + (place.frame.h - heights.reduce((sum, h) => sum + h, 0)) / 2
    return shown.flatMap((marks, index) => {
        const h = heights[index]
        let x = left
        const elements = marks.flatMap(({ mark, w }) => {
            x += mark.gap ?? 0
            const drawn = w > 0 ? kindOf(mark).draw(mark, place, box(x, y, right - x, h), context) : []
            x += w
            return drawn
        })
        y += h
        return elements
    })
}

/** All slots of one row. A `gap` is the room towards the lines. At the right it stays when the slot is empty. */
function drawSlots(slots, place, context) {
    const { look, guard } = context
    const { frame } = place
    const middle = slots.findIndex((slot) => slot.lines)
    let left = frame.x + look.rowPadding
    let right = frame.x + frame.w - look.rowPadding
    const elements = []
    for (const slot of slots.slice(0, middle)) {
        const found = guard("row", () => markIn(slot, place, context), null)
        if (!found) continue
        elements.push(...guard("row", () => kindOf(found.mark).draw(found.mark, place, box(left, frame.y, found.w, frame.h), context), []))
        left += found.w + (slot.gap ?? 0)
    }
    for (const slot of slots.slice(middle + 1).reverse()) {
        const found = guard("row", () => markIn(slot, place, context), null)
        if (found) {
            // The frame of a text begins at the row, so that rounding cuts no letter off.
            const x = found.mark.text ? frame.x : right - found.w
            elements.push(...guard("row", () => kindOf(found.mark).draw({ ...found.mark, align: "right" }, place, box(x, frame.y, right - x, frame.h), context), []))
            right -= found.w
        }
        right -= slot.gap ?? 0
    }
    return [...elements, ...guard("row", () => drawLines(slots[middle].lines, place, left, right, context), [])]
}

const rows = Object.assign((context) => context.geometry.rows.flatMap((place) => [
    ...context.look.row.behind.flatMap((mark) => context.guard("row", () => drawBehind(mark, place, context), [])),
    ...drawSlots(context.look.row.slots, place, context),
]), { area: "list" })

module.exports = { rows, STATES }
