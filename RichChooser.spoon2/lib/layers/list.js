// What is drawn in the list besides the rows. These layers move with the rows and are cut off at its edges.

"use strict"

const { flat } = require("../drawing/objects.js")
const { line } = require("../drawing/elements.js")
const { box, inset, fill } = require("../drawing/shapes.js")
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
    return flat(line(text, place, { size: look.sectionSize, color: look.colors.dim, font: { textWeight: "semibold", ...typeface(look) } }), place)
}))

const scrollbar = inList(({ geometry: { list, contentHeight, scroll }, look }) => {
    if (contentHeight <= list.h) return []
    const h = Math.max(24, list.h * list.h / contentHeight)
    const way = (list.h - h - 4) * scroll / (contentHeight - list.h)
    return [fill(box(list.x + list.w - 5, list.y + 2 + way, 3, h), look.colors.scrollbar, 1.5)]
})

module.exports = { onRows, layers: { headings, scrollbar } }
