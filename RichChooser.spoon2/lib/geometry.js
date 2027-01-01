// Where everything goes. Pure: it takes the state and a look, and returns named rectangles.
// Nothing here draws, and nothing here knows Hammerspoon.

"use strict"

const { hasContent } = require("./layers/slots.js")

/** @typedef {{ x: number, y: number, w: number, h: number }} Frame */

const inside = (frame, x, y) => x >= frame.x && x < frame.x + frame.w && y >= frame.y && y < frame.y + frame.h

/** The room at the end of the list for a footer that floats over it. */
const cover = ({ footer, footerHeight, inset }) => footer.floating && footerHeight ? footerHeight + inset : 0

/** The height of the message in place of the rows, and the least that a list gets. */
const least = (look) => look.rowHeight + 2 * look.listPadding + cover(look)

/**
 * Stacks the rows and their headings, from 0 down, as if the list had no end. With `columns` in the look they
 * are tiles side by side. A section begins a new line of them, and a row that cannot be picked has a line of
 * its own: it is a message, and would be cut in a tile.
 * @param {any[]} rows
 * @param {any} look
 * @returns {{ rows: { y: number, h: number, top: number, starts: boolean, line: number, column: number, tile: boolean }[], headings: { y: number, h: number, text: string }[], height: number }}
 *   `top` is where the heading above a row's line begins, or the line itself without one; `starts` marks the first row
 *   of a section; `tile` is false for a row as wide as the list
 */
function stack(rows, look) {
    const placed = []
    const headings = []
    let y = look.listPadding
    rows.forEach((row, index) => {
        const starts = Boolean(row.section) && row.section !== rows[index - 1]?.section
        const tile = look.columns > 1 && row.enabled !== false
        const before = placed[index - 1]
        if (tile && before?.tile && !starts && before.column + 1 < look.columns) {
            placed.push({ ...before, starts, column: before.column + 1 })
            return
        }
        const top = y
        if (starts && look.headingHeight) {
            headings.push({ y, h: look.headingHeight, text: row.section })
            y += look.headingHeight
        }
        placed.push({ y, h: look.rowHeight, top, starts, line: before ? before.line + 1 : 0, column: 0, tile })
        y += look.rowHeight
    })
    return { rows: placed, headings, height: rows.length ? y + look.listPadding + cover(look) : 0 }
}

/**
 * Works out every rectangle of the panel, in the coordinates of the canvas.
 * @param {any} state `rows`, `selected`, `scroll`, `title`, `logo`, `footer`, `empty` and `origin`
 * @param {any} look
 * @param {ReturnType<typeof stack>} [all] The stacked rows, when they are known already
 */
function measure(state, look, all = stack(state.rows, look)) {
    const { x, y: top } = state.origin ?? { x: look.margin, y: look.fieldAtEnd ? canvasSize(look).h - look.margin - heightOf(state, look, all) : look.margin }
    const w = look.width
    let y = top
    const take = (h) => { const frame = { x, y, w, h }; y += h; return frame }
    const header = hasContent(look.header.slots, state) ? take(look.headerHeight) : null
    const above = look.fieldAtEnd ? null : take(look.fieldHeight)
    const message = !state.rows.length && state.empty ? take(least(look)) : null
    const list = take(listHeight(all, look))
    const footer = !state.footer ? null : look.footer.floating ? floatAt(x, y, look) : take(look.footerHeight)
    const field = above ?? take(look.fieldHeight)
    const scroll = clampScroll(state.scroll, all.height, list.h)
    const shown = (item) => item.y + item.h > scroll && item.y < scroll + list.h
    const place = (item) => ({ ...across(item, x + look.inset, w - 2 * look.inset, look), y: list.y + item.y - scroll, h: item.h })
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

/** Where an item begins in the width of the list, and how wide it is. Tiles are on whole points, or their texts would be blurred. */
function across({ tile, column }, x, w, { columns }) {
    if (!tile) return { x, w }
    const edge = (number) => Math.round(w * number / columns)
    return { x: x + edge(column), w: edge(column + 1) - edge(column) }
}

/** The height of the whole panel. */
function heightOf(state, look, all) {
    const header = hasContent(look.header.slots, state) ? look.headerHeight : 0
    const footer = state.footer && !look.footer.floating ? look.footerHeight : 0
    return header + look.fieldHeight + (!state.rows.length && state.empty ? least(look) : listHeight(all, look)) + footer
}

/** The frame of a footer that floats over the end of a panel. */
function floatAt(x, bottom, { width, inset, footerHeight, footer }) {
    const most = width - 2 * inset
    const w = footer.width ? Math.min(footer.width, most) : most
    return { x: x + (width - w) / 2, y: bottom - inset - footerHeight, w, h: footerHeight }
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
    const end = row.y + row.h + look.listPadding + cover(look)
    let scroll = state.scroll
    if (end > scroll + height) scroll = end - height
    if (row.top - look.listPadding < scroll) scroll = row.top - look.listPadding
    return clampScroll(scroll, all.height, height)
}

/** The room at the right that a menu over the edge needs with its shadow, beyond the margin. */
const beside = ({ inset, margin, menu }) => menu ? Math.max(0, menu.shift.x - inset + menu.shadow + menu.shadowDrop - margin) : 0

/**
 * The size of the canvas: the largest the panel can get, so that it never has to be resized.
 * @param {any} look
 * @returns {{ w: number, h: number }}
 */
function canvasSize(look) {
    return { w: look.width + 2 * look.margin + beside(look), h: look.headerHeight + look.fieldHeight + Math.max(look.listHeight, least(look)) + look.footerHeight + 2 * look.margin }
}

/**
 * Where the canvas goes on a screen: with the panel in the middle, and the panel's top as far down as the look says.
 * @param {any} look
 * @param {Frame} screen
 * @returns {Frame}
 */
function placeOn(look, screen) {
    const size = canvasSize(look)
    return { x: Math.round(screen.x + (screen.w - look.width) / 2 - look.margin), y: Math.round(screen.y + screen.h * look.top - look.margin), ...size }
}

/**
 * The look with its width and list cut down to what the screen has room for, and a menu that stays on it.
 * @param {any} look
 * @param {Frame} screen
 */
function fit(look, screen) {
    const others = look.headerHeight + look.fieldHeight + look.footerHeight
    const room = Math.floor(screen.h * (1 - look.top)) - others - look.inset
    const width = Math.min(look.width, screen.w - 2 * look.inset)
    const listHeight = Math.max(least(look), Math.min(look.listHeight, room))
    const { menu } = look
    return {
        ...look, width, listHeight,
        menu: {
            ...menu, width: Math.min(menu.width, width - 2 * look.inset), listHeight: Math.min(menu.listHeight, listHeight - 2 * look.inset),
            shift: { ...menu.shift, x: Math.min(menu.shift.x, look.inset + Math.floor((screen.w - width) / 2)) },
        },
    }
}

/**
 * Where the menu begins: above the footer at the right, or level with the highlighted row, and moved from
 * there by its `shift`. It never covers the field, unless it is moved there, and stays on the canvas with
 * its shadow; the canvas has the room at the right that it needs. In a short panel it goes past the lower edge, where the canvas has room for the longest list.
 * @param {ReturnType<typeof measure>} places
 * @param {any} look
 * @param {number} height Of the menu
 * @returns {{ x: number, y: number }}
 */
function placeMenu({ panel, field, footer, rows }, look, height) {
    const { menu } = look
    const corner = (footer?.y ?? panel.y + panel.h) - look.inset - height
    const row = menu.place === "row" ? rows.find(({ selected }) => selected) : null
    const y = Math.max(field.y + field.h + look.inset, Math.min(corner, row?.frame.y ?? corner))
    const canvas = canvasSize(look)
    /** Moves it as far as the canvas has room for it and its shadow. */
    const move = (from, by, size, all) => {
        const last = all - menu.shadow - menu.shadowDrop - size
        return Math.max(Math.min(from, menu.shadow), Math.min(Math.max(from, last), from + by))
    }
    return {
        x: move(panel.x + panel.w - look.inset - menu.width, menu.shift.x, menu.width, canvas.w),
        y: move(y, menu.shift.y, height, canvas.h),
    }
}

/**
 * Where the canvas goes of a chooser that is opened over another one: its panel begins where the menu of
 * actions would, and its lower edge stays there when the rows get fewer.
 * @param {{ places: ReturnType<typeof measure>, look: any, frame: Frame }} below The other one, and its canvas on the screen
 * @param {any} look
 * @param {number} height Of the panel as it opens
 * @returns {Frame}
 */
function placeOver({ places, look: other, frame }, look, height) {
    const at = placeMenu(places, { ...other, menu: look }, height)
    const size = canvasSize(look)
    const inCanvas = look.fieldAtEnd ? size.h - look.margin - height : look.margin
    return { x: frame.x + at.x - look.margin, y: frame.y + at.y - inCanvas, ...size }
}

/** What each arrow key moves by. */
const ARROWS = { up: { lines: -1 }, down: { lines: 1 }, left: { rows: -1 }, right: { rows: 1 } }

/**
 * The row that an arrow key goes to: up and down to the one above or below, or the last of that line when
 * it is shorter; left and right to the one before or behind, also in another line.
 * @param {ReturnType<typeof stack>} all
 * @param {number} index
 * @param {"up" | "down" | "left" | "right"} arrow
 * @param {boolean} [wrap] Whether it goes on at the other end. Otherwise it stays
 * @returns {number}
 */
function step({ rows }, index, arrow, wrap = false) {
    const from = rows[index]
    if (!from) return index
    const end = (to, count) => wrap ? (to + count) % count : Math.max(0, Math.min(count - 1, to))
    const by = ARROWS[arrow]
    if ("rows" in by) return end(index + by.rows, rows.length)
    const line = end(from.line + by.lines, rows[rows.length - 1].line + 1)
    return rows.findLastIndex((row) => row.line === line && row.column <= from.column)
}

/**
 * How many lines Page Up and Page Down move by.
 * @param {any} look
 * @returns {number}
 */
const pageSize = (look) => Math.max(1, Math.floor((look.listHeight - cover(look)) / look.rowHeight) - 1)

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
    if (!inside(geometry.list, x, y) || geometry.footer && inside(geometry.footer, x, y)) return {}
    const row = geometry.rows.find((one) => inside(one.frame, x, y))
    return row ? { row: row.index } : {}
}

module.exports = { measure, reveal, stack, listHeight, clampScroll, canvasSize, placeOn, placeMenu, placeOver, fit, step, pageSize, at, inside }
