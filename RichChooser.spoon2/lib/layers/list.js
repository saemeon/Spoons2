// What is drawn in the list. These layers move with the rows and are cut off at its edges.

"use strict"

const { box, inset, fill, text, caps, runs } = require("./shapes.js")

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

const everyRow = (draw) => onRows(() => true, draw)

const rightEnd = ({ frame }, look) => frame.x + frame.w - look.rowPadding

/** What stands at the right end of a row: the section's name, or keys, or a short text. */
function atRightEnd({ row, starts }, look) {
    if (look.sectionNames && starts) return "section"
    if (row.keys?.length) return "keys"
    return row.accessory ? "accessory" : null
}

/** Where the label has to end, because of what stands at the right end. */
function labelEnd(place, context) {
    const { look, width } = context
    const right = rightEnd(place, look)
    switch (atRightEnd(place, look)) {
        case "section": return right - width(place.row.section, { textSize: look.sectionSize })
        case "keys": return caps(place.row.keys, right, place.frame, context).left
        case "accessory": return right - width(place.row.accessory, { textSize: look.descriptionSize })
        default: return right
    }
}

const headings = inList(({ geometry, look }) => geometry.headings.map(({ text: name, frame }) =>
    text(name, inset(frame, look.rowPadding), look.sectionSize, look.colors.dim, { textWeight: "semibold" })))

const hover = everyRow(({ frame, hovered, selected }, { look }) =>
    hovered && !selected ? [fill(frame, look.colors.hover, look.rowRadius)] : [])

const selection = everyRow(({ frame, selected }, { look }) =>
    selected ? [fill(frame, look.colors.selection, look.rowRadius)] : [])

/** A line above the first row of each section but the first in the list. */
const separators = everyRow(({ index, frame, starts }, { look }) =>
    starts && index > 0 ? [fill(box(frame.x, frame.y - 0.5, frame.w, 1), look.colors.line)] : [])

/** The section's name at the right end of its first row, as VS Code has it. */
const sectionNames = everyRow(({ row, frame, starts }, { look }) =>
    starts ? [text(row.section, inset(frame, 0, look.rowPadding), look.sectionSize, look.colors.accent, { textAlignment: "right" })] : [])

const icons = everyRow(({ row, frame }, { look, image }) => {
    const drawn = row.icon ? image(row.icon) : null
    if (!drawn) return []
    const size = look.iconSize
    return [{
        type: "image", image: drawn, imageAlpha: row.enabled === false ? 0.4 : 1,
        frame: box(frame.x + look.rowPadding, frame.y + (frame.h - size) / 2, size, size),
    }]
})

/** The label with its matched letters, then the description. Cut where the right end begins. */
const labels = everyRow((place, context) => {
    const { row, frame } = place
    const { look, width } = context
    const end = labelEnd(place, context) - 10
    const elements = []
    let x = frame.x + look.rowPadding + (look.iconSize ? look.iconSize + 10 : 0)

    function put(value, size, color, font = {}) {
        const w = width(value, { textSize: size, ...font })
        const room = Math.min(w + 1, end - x)
        // A cut text needs room for a letter and the ellipsis.
        if (room > w || room > size * 2) elements.push(text(value, box(x, frame.y, room, frame.h), size, color, font))
        x += w
    }

    const color = row.enabled === false ? look.colors.dim : look.colors.text
    for (const { text: part, matched } of runs(row.label, row.positions)) {
        put(part, look.labelSize, matched ? look.colors.match : color, { textWeight: matched ? "bold" : look.labelWeight })
    }
    x += 8
    if (row.description) put(row.description, look.descriptionSize, look.colors.dim)
    return elements
})

/** Keys, or else a short text, at the right end of a row. */
const accessories = everyRow((place, context) => {
    const { row, frame } = place
    const { look } = context
    switch (atRightEnd(place, look)) {
        case "keys": return caps(row.keys, rightEnd(place, look), frame, context).elements
        case "accessory": return [text(row.accessory, inset(frame, 0, look.rowPadding), look.descriptionSize, look.colors.dim, { textAlignment: "right" })]
        default: return []
    }
})

const scrollbar = inList(({ geometry: { list, contentHeight, scroll }, look }) => {
    if (contentHeight <= list.h) return []
    const h = Math.max(24, list.h * list.h / contentHeight)
    const way = (list.h - h - 4) * scroll / (contentHeight - list.h)
    return [fill(box(list.x + list.w - 5, list.y + 2 + way, 3, h), look.colors.scrollbar, 1.5)]
})

module.exports = { onRows, layers: { headings, hover, selection, separators, sectionNames, icons, labels, accessories, scrollbar } }
