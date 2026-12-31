// The layouts: sizes, and where things are. Sizes are in points; `layers` goes from the bottom to the top. No
// colours: those are in drawing/themes.js.

"use strict"

const BASE = {
    place: "middle", edge: 32,
    margin: 40, padding: 14, gap: 8, radius: 14, borderWidth: 1, shadow: 22,
    titleSize: 13, lineHeight: 22,
    tileWidth: 116, tileHeight: 104, tileRadius: 10,
    // Up to `columns` tiles side by side, and `manyColumns` from `manyTiles` on.
    leastColumns: 3, columns: 4, manyTiles: 13, manyColumns: 6,
    keySize: 15, keyRadius: 6, labelSize: 13, descriptionSize: 11,
    // Where things are in a tile: from its left or right edge, or from both without `w`.
    parts: {
        icon: { left: 12, top: 12, w: 28, h: 28 },
        key: { right: 12, top: 12, w: 26, h: 26 },
        label: { left: 10, right: 10, top: 50, h: 20 },
        description: { left: 10, right: 24, top: 72, h: 18 },
        mark: { right: 10, top: 76, w: 11, h: 11 },
    },
    layers: ["panel", "title", "lines", "tiles", "selection", "icons", "keys", "labels", "descriptions", "marks"],
}

/** @type {Record<string, any>} */
const layouts = {
    tiles: {},
    // One line for each tile, along the lower edge of the screen.
    guide: {
        place: "bottom",
        tileWidth: 230, tileHeight: 32, tileRadius: 7,
        leastColumns: 1, columns: 4, manyColumns: 4,
        keySize: 13,
        parts: {
            key: { left: 5, top: 5, w: 22, h: 22 },
            icon: { left: 35, top: 7, w: 18, h: 18 },
            label: { left: 61, right: 24, top: 6, h: 20 },
            description: null,
            mark: { right: 7, top: 11, w: 11, h: 11 },
        },
    },
}

module.exports = { BASE, layouts }
