// What is drawn on the tiles. Where a part of a tile goes is known already: it is in `parts`.

"use strict"

const { fill, text } = require("./shapes.js")

// How strong a tile is drawn that cannot be picked.
const FAINT = 0.4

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

const everyTile = (draw) => onTiles(() => true, draw)

const framed = (frame, radius, color, border, width) => ({ ...fill(frame, color, radius), action: "strokeAndFill", strokeColor: border, strokeWidth: width })

const tiles = everyTile(({ frame }, { look }) => [framed(frame, look.tileRadius, look.colors.tile, look.colors.tileBorder, 1)])

const selection = everyTile(({ frame, selected }, { look }) =>
    selected ? [framed(frame, look.tileRadius, look.colors.selection, look.colors.selectionBorder, 2)] : [])

const icons = everyTile(({ row, parts }, { image }) => {
    const drawn = row.icon && parts.icon ? image(row.icon) : null
    return drawn ? [{ type: "image", image: drawn, imageAlpha: row.enabled === false ? FAINT : 1, imageScaling: "scaleProportionally", frame: parts.icon }] : []
})

const keys = everyTile(({ key, parts }, { look }) => key && parts.key ? [
    fill(parts.key, look.colors.key, look.keyRadius),
    text(key.toUpperCase(), parts.key, look.keySize, look.colors.text, { textAlignment: "center", textWeight: "semibold" }),
] : [])

const labels = everyTile(({ row, parts }, { look }) =>
    parts.label ? [text(row.label, parts.label, look.labelSize, row.enabled === false ? look.colors.dim : look.colors.text)] : [])

const descriptions = everyTile(({ row, parts }, { look }) =>
    row.description && parts.description ? [text(row.description, parts.description, look.descriptionSize, look.colors.dim)] : [])

/** What a pick does to the panel: an arrow leads to other rows, a pin keeps it open. */
const markOf = (row) => row.leads ? "chevron.right" : row.stay ? "pin" : null

const marks = everyTile(({ row, parts }, { image }) => {
    const symbol = markOf(row)
    const drawn = symbol && parts.mark ? image({ symbol }) : null
    return drawn ? [{ type: "image", image: drawn, imageAlpha: 0.6, imageScaling: "scaleProportionally", frame: parts.mark }] : []
})

module.exports = { onTiles, layers: { tiles, selection, icons, keys, labels, descriptions, marks } }
