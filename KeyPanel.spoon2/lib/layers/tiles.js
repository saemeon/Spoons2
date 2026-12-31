// What is drawn on the tiles. Where a part of a tile goes is known already: it is in `parts`.

"use strict"

const { flat } = require("../drawing/objects.js")
const { onHighlight } = require("../drawing/layers.js")
const { FAINT, framed, icon, keycap, text } = require("../drawing/elements.js")

/**
 * A layer that draws on some tiles.
 * @param {(row: any, index: number) => boolean} where Which rows
 * @param {(tile: any, context: any) => any[]} draw What to draw on each of them
 */
function onTiles(where, draw) {
    return (context) => context.places.tiles
        .filter((tile) => where(tile.row, tile.index))
        .flatMap((tile) => draw(tile, context))
}

/** For each tile; the highlighted one with the colours that the theme has for that. */
const everyTile = (draw) => onTiles(() => true, (tile, context) => draw(tile, tile.selected ? { ...context, look: onHighlight(context.look) } : context))

/** A text in its place in a tile. */
const line = (value, { w, h }, size, color) => text(value, { w, height: h, size, color })

const tiles = everyTile(({ frame }, { look }) =>
    flat(framed(frame, { fill: look.colors.tile, radius: look.tileRadius, border: look.colors.tileBorder }), frame))

const selection = everyTile(({ frame, selected }, { look }) =>
    selected ? flat(framed(frame, { fill: look.colors.selection, radius: look.tileRadius, border: look.colors.selectionBorder, borderWidth: 2 }), frame) : [])

const icons = everyTile(({ row, parts }, { image, look }) => {
    const drawn = row.icon && parts.icon ? image(row.icon, look.colors.symbol) : null
    return drawn ? flat(icon(drawn, parts.icon, row.enabled === false ? FAINT : 1), parts.icon) : []
})

const keys = everyTile(({ key, parts }, { look }) => key && parts.key ? flat(keycap(key.toUpperCase(), {
    size: look.keySize, w: parts.key.w, height: parts.key.h, radius: look.keyRadius,
    fill: look.colors.key, color: look.colors.text, font: { textWeight: "semibold" },
}), parts.key) : [])

const labels = everyTile(({ row, parts }, { look }) =>
    parts.label ? flat(line(row.label, parts.label, look.labelSize, row.enabled === false ? look.colors.dim : look.colors.text), parts.label) : [])

const descriptions = everyTile(({ row, parts }, { look }) =>
    row.description && parts.description ? flat(line(row.description, parts.description, look.descriptionSize, look.colors.dim), parts.description) : [])

/** What a pick does to the panel: an arrow leads to other rows, a pin keeps it open. */
const markOf = (row) => row.leads ? "chevron.right" : row.stay ? "pin" : null

const marks = everyTile(({ row, parts }, { image, look }) => {
    const symbol = markOf(row)
    const drawn = symbol && parts.mark ? image({ symbol }, look.colors.symbol) : null
    return drawn ? flat(icon(drawn, parts.mark, 0.6), parts.mark) : []
})

module.exports = { onTiles, layers: { tiles, selection, icons, keys, labels, descriptions, marks } }
