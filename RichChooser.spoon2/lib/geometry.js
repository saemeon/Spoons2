// Where everything goes. Pure: it takes the state and a look, and returns named rectangles.
// Nothing here draws, and nothing here knows Hammerspoon.

"use strict"

/** @typedef {{ x: number, y: number, w: number, h: number }} Frame */

const inside = (frame, x, y) => x >= frame.x && x < frame.x + frame.w && y >= frame.y && y < frame.y + frame.h

/**
 * Stacks the rows and their headings, from 0 down, as if the list had no end.
 * @param {any[]} rows
 * @param {any} look
 * @returns {{ rows: { y: number, h: number, top: number, starts: boolean }[], headings: { y: number, h: number, text: string }[], height: number }}
 *   `top` is where a row's heading begins, or the row itself without one; `starts` marks the first row of a section
 */
function stack(rows, look) {
    const placed = []
    const headings = []
    let y = look.listPadding
    rows.forEach((row, index) => {
        const starts = Boolean(row.section) && row.section !== rows[index - 1]?.section
        const top = y
        if (starts && look.headingHeight) {
            headings.push({ y, h: look.headingHeight, text: row.section })
            y += look.headingHeight
        }
        placed.push({ y, h: look.rowHeight, top, starts })
        y += look.rowHeight
    })
    return { rows: placed, headings, height: rows.length ? y + look.listPadding : 0 }
}

/**
 * Works out every rectangle of the panel, in the coordinates of the canvas.
 * @param {any} state `rows`, `selected`, `scroll`, `title`, `footer` and `empty`
 * @param {any} look
 */
function measure(state, look) {
    const x = look.margin
    const w = look.width
    let y = look.margin
    const take = (h) => { const frame = { x, y, w, h }; y += h; return frame }
    const header = state.title ? take(look.headerHeight) : null
    const field = take(look.fieldHeight)
    const all = stack(state.rows, look)
    const message = !state.rows.length && state.empty ? take(look.rowHeight + 2 * look.listPadding) : null
    const list = take(Math.min(all.height, look.listHeight))
    const footer = state.footer ? take(look.footerHeight) : null
    const scroll = clampScroll(state.scroll, all.height, list.h)
    const shown = (item) => item.y + item.h > scroll && item.y < scroll + list.h
    const place = (item) => ({ x: x + look.inset, y: list.y + item.y - scroll, w: w - 2 * look.inset, h: item.h })
    return {
        header, field, message, list, footer, scroll,
        panel: { x, y: look.margin, w, h: y - look.margin },
        contentHeight: all.height,
        rows: all.rows.map((item, index) => ({ item, index })).filter(({ item }) => shown(item)).map(({ item, index }) => ({
            index, row: state.rows[index], frame: place(item), starts: item.starts, selected: index === state.selected, hovered: index === state.hovered,
        })),
        headings: all.headings.filter(shown).map((item) => ({ text: item.text, frame: place(item) })),
    }
}

function clampScroll(scroll, content, height) {
    return Math.max(0, Math.min(scroll, content - height))
}

/**
 * The scroll position that brings a row in sight, moving as little as possible.
 * @param {any} state
 * @param {any} look
 * @returns {number}
 */
function reveal(state, look) {
    const all = stack(state.rows, look)
    const height = Math.min(all.height, look.listHeight)
    const row = all.rows[state.selected]
    if (!row) return 0
    let scroll = state.scroll
    if (row.y + row.h + look.listPadding > scroll + height) scroll = row.y + row.h + look.listPadding - height
    if (row.top - look.listPadding < scroll) scroll = row.top - look.listPadding
    return clampScroll(scroll, all.height, height)
}

/**
 * The size of the canvas: the largest the panel can get, so that it never has to be resized.
 * @param {any} look
 * @returns {{ w: number, h: number }}
 */
function canvasSize(look) {
    const empty = look.rowHeight + 2 * look.listPadding
    return { w: look.width + 2 * look.margin, h: look.headerHeight + look.fieldHeight + Math.max(look.listHeight, empty) + look.footerHeight + 2 * look.margin }
}

/**
 * How many rows Page Up and Page Down move by.
 * @param {any} look
 * @returns {number}
 */
const pageSize = (look) => Math.max(1, Math.floor(look.listHeight / look.rowHeight) - 1)

/**
 * What is at a point: a button first, then a row.
 * @param {ReturnType<typeof measure>} geometry
 * @param {{ id: any, frame: Frame }[]} buttons
 * @param {number} x
 * @param {number} y
 * @returns {{ button?: any, row?: number }}
 */
function at(geometry, buttons, x, y) {
    const button = buttons.findLast((one) => inside(one.frame, x, y))
    if (button) return { button: button.id }
    if (!inside(geometry.list, x, y)) return {}
    const row = geometry.rows.find((one) => inside(one.frame, x, y))
    return row ? { row: row.index } : {}
}

module.exports = { measure, reveal, canvasSize, pageSize, at, inside, stack }
