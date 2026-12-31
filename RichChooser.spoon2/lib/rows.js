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
    for (const name of ["label", "description", "accessory", "section"]) {
        const value = row[name]
        if (value !== undefined && value !== null && typeof value !== "string") fixed[name] = String(value)
    }
    for (const name of ["positions", "keys"]) {
        const value = row[name]
        if (value !== undefined && value !== null && !Array.isArray(value)) fixed[name] = []
    }
    return Object.keys(fixed).length ? { ...row, ...fixed } : row
}

/**
 * The rows that can be shown.
 * @param {any} rows What was given
 * @param {(part: string, error: unknown) => void} report
 * @returns {any[]}
 */
function clean(rows, report) {
    if (rows === undefined || rows === null) return []
    if (!Array.isArray(rows)) {
        report("rows", "not a list")
        return []
    }
    const good = rows.map(cleanRow).filter(Boolean)
    if (good.length < rows.length) report("rows", "a row without a label is left out")
    return good
}

module.exports = { clean }
