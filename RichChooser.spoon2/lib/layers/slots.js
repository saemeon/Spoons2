// Puts marks side by side from a description in the look: a row, the footer, the line of the search
// field. One slot is the middle, which takes the room that the others leave. Pure.

"use strict"

const { box } = require("../drawing/shapes.js")
const { kindOf, heightOf } = require("./marks.js")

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

const isMiddle = (slot) => Boolean(slot.lines || slot.input)

/** Where the slots of a line begin and end. A button has room inside its box, so it goes nearer to the edge. */
function edges(slots, frame, look, padding) {
    const room = (slot) => look.inset + (slot.buttons ? 0 : padding)
    return { left: frame.x + room(slots[0]), right: frame.x + frame.w - room(slots.at(-1)) }
}

/**
 * Finds the places of all slots but the middle. A `gap` is the room towards the middle. At the right it
 * stays when the slot is empty.
 * @param {any[]} slots
 * @param {any} place `row` is what the marks take their values from, `frame` where they go
 * @param {any} context
 * @param {{ left: number, right: number }} ends
 * @param {string} part Whose mistake it is when something fails
 * @returns {{ found: { mark: any, frame: any }[], left: number, right: number }} The marks with their frames, and the room for the middle
 */
function arrange(slots, place, context, { left, right }, part) {
    const { frame } = place
    const middle = slots.findIndex(isMiddle)
    const look = (slot) => context.guard(part, () => markIn(slot, place, context), null)
    const found = []
    for (const slot of slots.slice(0, middle)) {
        const one = look(slot)
        if (!one) continue
        found.push({ mark: one.mark, frame: box(left, frame.y, one.w, frame.h) })
        left += one.w + (slot.gap ?? 0)
    }
    for (const slot of slots.slice(middle + 1).reverse()) {
        const one = look(slot)
        if (one) {
            // The frame of a text begins at the row, so that rounding cuts no letter off.
            const x = one.mark.text ? frame.x : right - one.w
            found.push({ mark: { ...one.mark, align: "right" }, frame: box(x, frame.y, right - x, frame.h) })
            right -= one.w
        }
        right -= slot.gap ?? 0
    }
    return { found, left, right }
}

/** Draws what `arrange` found. */
const drawFound = (found, place, context, part) => found.flatMap(({ mark, frame }) => context.guard(part, () => kindOf(mark).draw(mark, place, frame, context), []))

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

/** Draws all slots, with the lines in the middle. */
function drawSlots(slots, place, context, ends, part) {
    const { found, left, right } = arrange(slots, place, context, ends, part)
    const { lines } = slots.find(isMiddle)
    return [...drawFound(found, place, context, part), ...context.guard(part, () => drawLines(lines, place, left, right, context), [])]
}

module.exports = { STATES, applies, arrange, drawFound, drawSlots, edges, isMiddle }
