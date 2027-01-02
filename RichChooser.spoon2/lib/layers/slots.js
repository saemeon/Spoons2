// Puts marks side by side from a description in the look: a row, the header, the footer, the line of
// the search field. One slot is the middle, which takes the room that the others leave. Pure.

"use strict"

const { box } = require("../drawing/shapes.js")
const { make, valueOf } = require("./marks.js")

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

/** The piece of a slot that has something to draw. Of several marks in `first` it is the first one. */
function pieceIn(slot, place, context, more) {
    for (const mark of slot.first ?? [slot]) {
        if (!applies(mark, place)) continue
        const piece = make({ ...mark, ...more }, place, context)
        if (piece.w > 0) return piece
    }
    return null
}

const isMiddle = (slot) => Boolean(slot.lines || slot.input)

/** Whether one of the marks has a value in `row`. */
const hasContent = (slots, row) => slots
    .flatMap((slot) => slot.first ?? slot.lines?.flat() ?? [slot])
    .some((mark) => valueOf(mark.text ?? mark.image ?? mark.badge ?? mark.keys ?? mark.checkbox, row))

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
 * @returns {{ found: { piece: any, frame: any }[], left: number, right: number }} The pieces with their frames, and the room for the middle
 */
function arrange(slots, place, context, { left, right }, part) {
    const { frame } = place
    const middle = slots.findIndex(isMiddle)
    const pieceAt = (slot, more) => context.guard(part, () => pieceIn(slot, place, context, more), null)
    const found = []
    for (const slot of slots.slice(0, middle)) {
        const piece = pieceAt(slot)
        if (!piece) continue
        found.push({ piece, frame: box(left, frame.y, piece.w, frame.h) })
        left += piece.w + (slot.gap ?? 0)
    }
    for (const slot of slots.slice(middle + 1).reverse()) {
        const piece = pieceAt(slot, { align: "right" })
        if (piece) {
            const w = Math.min(piece.w, right - frame.x)
            found.push({ piece, frame: box(right - w, frame.y, w, frame.h) })
            right -= piece.w
        }
        right -= slot.gap ?? 0
    }
    return { found, left, right }
}

/** Draws what `arrange` found. */
const drawFound = (found, context, part) => found.flatMap(({ piece, frame }) => context.guard(part, () => piece.draw(frame), []))

/** The lines of the middle, one below the other, centred on the height of the row. */
function drawLines({ lines, align }, place, left, right, context) {
    const { frame } = place
    const shown = lines
        .map((marks) => marks.filter((mark) => applies(mark, place)).map((mark) => ({ gap: mark.gap ?? 0, piece: make(mark, place, context) })))
        .filter((marks) => marks.some(({ piece }) => piece.w > 0))
    const heights = shown.map((marks) => Math.max(...marks.map(({ piece }) => piece.h)))
    let y = frame.y + (frame.h - heights.reduce((sum, h) => sum + h, 0)) / 2
    return shown.flatMap((marks, index) => {
        const h = heights[index]
        let x = left
        if (align === "center") {
            const w = marks.reduce((sum, { gap, piece }) => sum + gap + piece.w, 0)
            // In the middle of the whole line, but not over what is beside it. Between two points, letters are blurred.
            x = Math.max(left, Math.min(right - w, Math.round(frame.x + (frame.w - w) / 2)))
        }
        const elements = marks.flatMap(({ gap, piece }) => {
            x += gap
            const drawn = piece.w > 0 ? piece.draw(box(x, y, right - x, h)) : []
            x += piece.w
            return drawn
        })
        y += h
        return elements
    })
}

/** Draws all slots, with the lines in the middle. */
function drawSlots(slots, place, context, ends, part) {
    const { found, left, right } = arrange(slots, place, context, ends, part)
    const middle = slots.find(isMiddle)
    return [...drawFound(found, context, part), ...context.guard(part, () => drawLines(middle, place, left, right, context), [])]
}

module.exports = { STATES, applies, arrange, drawFound, drawSlots, edges, hasContent }
