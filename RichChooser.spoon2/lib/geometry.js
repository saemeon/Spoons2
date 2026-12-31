// Where everything goes. Pure: it takes the state and a look, and returns named rectangles.
// Nothing here draws, and nothing here knows Hammerspoon.

"use strict"

/** @typedef {{ x: number, y: number, w: number, h: number }} Frame */

// How far down the screen the panel begins.
const TOP = 0.2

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
 * @param {any} state `rows`, `selected`, `scroll`, `title`, `logo`, `footer`, `empty` and `origin`
 * @param {any} look
 * @param {ReturnType<typeof stack>} [all] The stacked rows, when they are known already
 */
function measure(state, look, all = stack(state.rows, look)) {
    const { x, y: top } = state.origin ?? { x: look.margin, y: look.margin }
    const w = look.width
    let y = top
    const take = (h) => { const frame = { x, y, w, h }; y += h; return frame }
    const header = state.title || state.logo ? take(look.headerHeight) : null
    const field = take(look.fieldHeight)
    const message = !state.rows.length && state.empty ? take(look.rowHeight + 2 * look.listPadding) : null
    const list = take(listHeight(all, look))
    const footer = state.footer ? take(look.footerHeight) : null
    const scroll = clampScroll(state.scroll, all.height, list.h)
    const shown = (item) => item.y + item.h > scroll && item.y < scroll + list.h
    const place = (item) => ({ x: x + look.inset, y: list.y + item.y - scroll, w: w - 2 * look.inset, h: item.h })
    return {
        header, field, message, list, footer, scroll,
        panel: { x, y: top, w, h: y - top },
        contentHeight: all.height,
        rows: all.rows.map((item, index) => ({ item, index })).filter(({ item }) => shown(item)).map(({ item, index }) => ({
            index, row: state.rows[index], frame: place(item), starts: item.starts, selected: index === state.selected, hovered: index === state.hovered,
        })),
        headings: all.headings.filter(shown).map((item) => ({ text: item.text, frame: place(item) })),
    }
}

/** The height of the list on screen. */
const listHeight = (all, look) => Math.min(all.height, look.listHeight)

/** A scroll position that does not go past the ends. */
function clampScroll(scroll, content, height) {
    return Math.max(0, Math.min(scroll, content - height))
}

/**
 * The scroll position that brings a row in sight, moving as little as possible.
 * @param {any} state
 * @param {any} look
 * @param {ReturnType<typeof stack>} [all]
 * @returns {number}
 */
function reveal(state, look, all = stack(state.rows, look)) {
    const height = listHeight(all, look)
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
 * Where the canvas goes on a screen: centred, with the panel's top a fifth of the way down.
 * @param {any} look
 * @param {Frame} screen
 * @returns {Frame}
 */
function placeOn(look, screen) {
    const size = canvasSize(look)
    return { x: Math.round(screen.x + (screen.w - size.w) / 2), y: Math.round(screen.y + screen.h * TOP - look.margin), ...size }
}

/**
 * The look with its width and list cut down to what the screen has room for.
 * @param {any} look
 * @param {Frame} screen
 */
function fit(look, screen) {
    const others = look.headerHeight + look.fieldHeight + look.footerHeight
    const room = Math.floor(screen.h * (1 - TOP)) - others - look.inset
    const least = look.rowHeight + 2 * look.listPadding
    const width = Math.min(look.width, screen.w - 2 * look.inset)
    const listHeight = Math.max(least, Math.min(look.listHeight, room))
    const { menu } = look
    return {
        ...look, width, listHeight,
        menu: { ...menu, width: Math.min(menu.width, width - 2 * look.inset), listHeight: Math.min(menu.listHeight, listHeight - 2 * look.inset) },
    }
}

/**
 * Where the menu begins: above the footer at the right, but never over the field. In a short panel
 * it goes past the lower edge, where the canvas has room for the longest list.
 * @param {ReturnType<typeof measure>} places
 * @param {any} look
 * @param {number} height Of the menu
 * @returns {{ x: number, y: number }}
 */
function placeMenu({ panel, field, footer }, look, height) {
    const bottom = footer?.y ?? panel.y + panel.h
    return { x: panel.x + panel.w - look.inset - look.menu.width, y: Math.max(field.y + field.h + look.inset, bottom - look.inset - height) }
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

module.exports = { measure, reveal, stack, listHeight, clampScroll, canvasSize, placeOn, placeMenu, fit, pageSize, at, inside }
