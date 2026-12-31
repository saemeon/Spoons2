// Where everything goes. Pure: it takes the state and a look, and returns named rectangles.
// Nothing here draws, and nothing here knows Hammerspoon.

"use strict"

/** @typedef {{ x: number, y: number, w: number, h: number }} Frame */

// The largest share of the screen's height that the panel takes.
const TALLEST = 0.8

const inside = (frame, x, y) => x >= frame.x && x < frame.x + frame.w && y >= frame.y && y < frame.y + frame.h

/**
 * How many tiles stand side by side.
 * @param {number} count The number of tiles
 * @param {any} look
 * @param {Frame} screen
 */
function columnsFor(count, look, screen) {
    const most = count >= look.manyTiles ? look.manyColumns : Math.min(count, look.columns)
    const room = Math.floor((screen.w - 2 * look.padding + look.gap) / (look.tileWidth + look.gap))
    return Math.max(1, Math.min(room, Math.max(look.leastColumns, most)))
}

/**
 * A part of a tile, such as its icon. It keeps a distance to the left or the right edge, or to
 * both when it has no width of its own.
 * @param {Frame} tile
 * @param {{ left?: number, right?: number, top: number, w?: number, h: number }} part
 * @returns {Frame}
 */
function placePart(tile, { left, right = 0, top, w, h }) {
    const wide = w ?? tile.w - (left ?? 0) - right
    return { x: left === undefined ? tile.x + tile.w - right - wide : tile.x + left, y: tile.y + top, w: wide, h }
}

/** Where a panel of some size goes on the screen. */
function placeOn(size, look, screen) {
    const free = screen.h - size.h
    const down = look.place === "bottom" ? free - look.edge : free / 3
    return { x: Math.round(screen.x + (screen.w - size.w) / 2), y: Math.round(screen.y + down) }
}

/**
 * Works out every rectangle, in the coordinates of the canvas, and where the canvas goes.
 * @param {any} state `title`, `lines`, `rows`, `keys` and `selected`
 * @param {any} look
 * @param {Frame} screen
 */
function measure(state, look, screen) {
    const { margin, padding, gap, lineHeight, tileWidth, tileHeight } = look
    const count = state.rows.length
    const columns = columnsFor(count, look, screen)
    const w = 2 * padding + columns * tileWidth + (columns - 1) * gap

    // The title and the lines, above the tiles
    let y = margin + padding
    const line = () => { const frame = { x: margin + padding, y, w: w - 2 * padding, h: lineHeight }; y += lineHeight; return frame }
    const title = state.title ? line() : null
    const lines = state.lines.map((text) => ({ text, frame: line() }))
    if (title || lines.length) y += gap

    // The rows of tiles that there is room for, with the highlighted tile among them
    const room = Math.floor((screen.h * TALLEST - (y - margin) - padding) / (tileHeight + gap))
    const shown = Math.min(Math.ceil(count / columns), Math.max(1, room))
    const start = Math.max(0, Math.floor(state.selected / columns) - shown + 1)
    const first = start * columns
    const tiles = state.rows.slice(first, first + shown * columns).map((row, at) => {
        const frame = {
            x: margin + padding + (at % columns) * (tileWidth + gap),
            y: y + Math.floor(at / columns) * (tileHeight + gap),
            w: tileWidth, h: tileHeight,
        }
        /** @type {Record<string, Frame>} */
        const parts = Object.fromEntries(Object.entries(look.parts).map(([name, part]) => [name, placePart(frame, part)]))
        const index = first + at
        return { index, row, key: state.keys[index], frame, parts, selected: index === state.selected }
    })

    const h = y - margin + shown * tileHeight + Math.max(0, shown - 1) * gap + padding
    const at = placeOn({ w, h }, look, screen)
    return {
        canvas: { x: at.x - margin, y: at.y - margin, w: w + 2 * margin, h: h + 2 * margin },
        panel: { x: margin, y: margin, w, h },
        title, lines, tiles, columns,
    }
}

/**
 * The place of the tile at a point, or -1.
 * @param {ReturnType<typeof measure>} places
 * @param {number} x
 * @param {number} y
 * @returns {number}
 */
const at = (places, x, y) => places.tiles.find(({ frame }) => inside(frame, x, y))?.index ?? -1

module.exports = { measure, placePart, inside, at }
