// Makes sure that a row has the shape the other parts rely on. Pure.

"use strict"

/**
 * One row, or null when nothing can be made of it. A sound row is returned as it is, so that
 * whoever gave it gets the same object back.
 * @param {any} row
 */
function cleanRow(row) {
    if (typeof row === "string") return { label: row }
    if (typeof row !== "object" || row === null || row.label === undefined || row.label === null) return null
    const fixed = {}
    for (const name of ["label", "description", "key"]) {
        const value = row[name]
        if (value !== undefined && value !== null && typeof value !== "string") fixed[name] = String(value)
    }
    return Object.keys(fixed).length ? { ...row, ...fixed } : row
}

/**
 * The rows that can be shown.
 * @param {any[]} rows
 * @param {(part: string, error: unknown) => void} report
 * @returns {any[]}
 */
function clean(rows, report) {
    const good = rows.map(cleanRow).filter(Boolean)
    if (good.length < rows.length) report("rows", "a row without a label is left out")
    return good
}

module.exports = { clean }
