// What the chooser knows: the text, the rows, the highlight, the scroll position. Pure: it is
// changed by calls and drawn by others. All rules about the highlight and scrolling are here.

"use strict"

const geometry = require("./geometry.js")

/**
 * The part of a completion that is not typed yet.
 * @param {string} text
 * @param {unknown} completion
 * @returns {string}
 */
function rest(text, completion) {
    if (!text || typeof completion !== "string") return ""
    return completion.toLowerCase().startsWith(text.toLowerCase()) ? completion.slice(text.length) : ""
}

/** What makes two rows the same one after the rows were asked for again. */
const identity = (row) => row?.id ?? row?.label

/**
 * @param {any} look
 * @param {{ text?: string, title?: string, logo?: any, placeholder?: string, empty?: string, fieldButtons?: any[], rowKeys?: boolean }} [start]
 */
function createModel(look, { text = "", title = "", logo = null, placeholder = "", empty = "", fieldButtons = [], rowKeys = false } = {}) {
    const state = {
        text, title, logo, placeholder, fieldButtons,
        // Whether the first ten rows show the key that picks them.
        rowKeys,
        // Stays empty until there was an answer, so that "No results" does not flash while waiting.
        empty: "",
        /** @type {any[]} */
        rows: [],
        selected: 0,
        scroll: 0,
        // Where the panel begins on the canvas. Without it, at the margin of the look.
        /** @type {{ x: number, y: number } | null} */
        origin: null,
        hovered: -1,
        /** @type {any} */
        hoveredButton: null,
        // Whether a letter is unfinished. It is on the screen, but not in the text.
        composing: false,
        hint: "",
        /** @type {any[]} */
        chips: [],
        /** @type {any} */
        footer: null,
    }
    // Where all rows are, kept because it takes time for thousands of them.
    let stacked = geometry.stack(state.rows, look)

    const model = {
        state,
        get row() { return state.rows[state.selected] ?? null },
        get places() { return geometry.measure(state, look, stacked) },

        setText(value) { state.text = value },

        /**
         * Takes new rows. The first is highlighted, or with `keep` the one that was before.
         * @param {any[]} rows
         * @param {boolean} [keep]
         */
        setRows(rows, keep = false) {
            const before = model.row
            const place = state.selected
            state.rows = rows
            state.empty = empty
            state.hovered = -1
            stacked = geometry.stack(rows, look)
            if (keep && before) {
                const same = rows.findIndex((row) => identity(row) === identity(before))
                state.selected = same >= 0 ? same : model.clamp(place)
            } else {
                state.selected = 0
                state.scroll = 0
            }
            state.scroll = geometry.reveal(state, look, stacked)
        },

        /** The nearest place in the list. */
        clamp: (index) => Math.max(0, Math.min(state.rows.length - 1, index)),

        /** The row that an arrow key goes to. */
        step: (arrow, wrap = false) => geometry.step(stacked, state.selected, arrow, wrap),

        /** The row that is a page further. */
        page(direction) {
            let index = state.selected
            for (let line = geometry.pageSize(look); line > 0; line--) index = geometry.step(stacked, index, direction > 0 ? "down" : "up")
            return index
        },

        /**
         * Highlights a row and brings it in sight.
         * @returns {boolean} Whether that changed anything
         */
        highlight(index) {
            if (index === state.selected || !state.rows[index]) return false
            state.selected = index
            state.scroll = geometry.reveal(state, look, stacked)
            return true
        },

        /** Scrolls down by some points; the highlight stays. Returns whether anything moved. */
        scrollBy(points) {
            const before = state.scroll
            state.scroll = geometry.clampScroll(before + points, stacked.height, geometry.listHeight(stacked, look))
            return state.scroll !== before
        },

        /**
         * Notes what the mouse is over. Returns whether that is something else than before.
         * @param {{ row?: number, button?: any }} hit
         */
        hover({ row = -1, button = null }) {
            if (row === state.hovered && button === state.hoveredButton) return false
            state.hovered = row
            state.hoveredButton = button
            return true
        },

        /** Takes what depends on the text and the highlighted row. */
        dress({ completion, chips, footer }) {
            state.hint = state.composing ? "" : rest(state.text, completion)
            state.chips = Array.isArray(chips) ? chips : []
            state.footer = footer && typeof footer === "object" ? footer : null
        },
    }
    return model
}

module.exports = { createModel, identity, rest }
