// What the panel knows: the title, the lines, the rows with their keys, the highlight. Pure: it
// is changed by calls and drawn by others.

"use strict"

const keys = require("./keys.js")
const { clean } = require("./rows.js")

/** What makes two rows the same one after an update. */
const identity = (row) => row?.id ?? row?.label

/** @param {(part: string, error: unknown) => void} report */
function createModel(report) {
    const state = {
        title: "",
        /** @type {string[]} */
        lines: [],
        /** @type {any[]} */
        rows: [],
        /** The key of each row. @type {(string | undefined)[]} */
        keys: [],
        selected: 0,
    }

    const model = {
        state,
        get row() { return state.rows[state.selected] ?? null },

        /**
         * Takes a new title, new lines or new rows; what is not given stays. The highlighted row
         * stays too, or else its place.
         * @param {{ title?: string, lines?: any[], rows?: any[] }} content
         */
        update({ title, lines, rows }) {
            if (title !== undefined) state.title = title ?? ""
            if (lines !== undefined) state.lines = (lines ?? []).map(String)
            if (rows === undefined) return
            const before = model.row
            state.rows = clean(rows ?? [], report)
            state.keys = keys.assign(state.rows, report)
            const same = before ? state.rows.findIndex((row) => identity(row) === identity(before)) : -1
            state.selected = same >= 0 ? same : Math.max(0, Math.min(state.rows.length - 1, state.selected))
        },

        /**
         * Highlights a row.
         * @returns {boolean} Whether that changed anything
         */
        select(index) {
            if (index === state.selected || !state.rows[index]) return false
            state.selected = index
            return true
        },

        /** Whether the highlighted row is this one, or the one that took its place in an update. */
        isHighlighted: (row) => model.row !== null && identity(model.row) === identity(row),

        /** The place of the row that a key picks, or -1. */
        find: (key) => state.keys.indexOf(key),
    }
    return model
}

module.exports = { createModel }
