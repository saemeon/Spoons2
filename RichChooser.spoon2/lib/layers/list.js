// What is drawn in the list besides the rows. These layers move with the rows and are cut off at its edges.

"use strict"

const { flat } = require("../drawing/objects.js")
const { text: textOf } = require("../drawing/elements.js")
const { onHighlight } = require("../drawing/layers.js")
const { box, inset, fill } = require("../drawing/shapes.js")
const { make } = require("./marks.js")
const { typeface } = require("./texts.js")

/** Marks a layer as part of the list. */
const inList = (draw) => Object.assign(draw, { area: "list" })

/**
 * A layer that draws on some rows.
 * @param {(row: any, index: number) => boolean} where Which rows
 * @param {(place: any, context: any) => any[]} draw What to draw on each of them
 */
function onRows(where, draw) {
    return inList((context) => context.geometry.rows
        .filter((place) => where(place.row, place.index))
        .flatMap((place) => draw(place, context)))
}

const headings = inList(({ geometry, look }) => geometry.headings.flatMap(({ text, frame }) => {
    const place = inset(frame, look.rowPadding)
    return flat(textOf(text, { w: place.w, height: place.h, size: look.sectionSize, color: look.colors.dim, font: { textWeight: "semibold", ...typeface(look) } }), place)
}))

/** A check mark in the upper right corner of the rows that are `picked`. */
const picked = onRows((row) => Boolean(row.picked), (place, context) => {
    const { x, y, w } = place.frame
    const look = place.selected ? onHighlight(context.look) : context.look
    const piece = make({ badge: () => "✓" }, place, { ...context, look })
    return piece.draw(box(x + w - piece.w - 4, y + 4, piece.w, piece.h))
})

const scrollbar = inList(({ geometry: { list, footer, contentHeight, scroll }, look }) => {
    if (contentHeight <= list.h) return []
    // A floating footer lies over the end of the list, where the panel has its round corners.
    const room = Math.min(list.h, footer ? footer.y - list.y : list.h)
    const h = Math.max(24, room * list.h / contentHeight)
    const way = (room - h - 4) * scroll / (contentHeight - list.h)
    return [fill(box(list.x + list.w - 5, list.y + 2 + way, 3, h), look.colors.scrollbar, 1.5)]
})

module.exports = { onRows, layers: { headings, picked, scrollbar } }
