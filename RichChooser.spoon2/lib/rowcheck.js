// Checks how a look describes its rows, so that a mistake shows when the chooser is made. Pure.

"use strict"

const { STATES } = require("./layers/rows.js")

const MARKS = ["text", "image", "keys", "badge"]
const FIELDS = {
    text: ["text", "when", "size", "weight", "design", "color", "matched", "gap"],
    image: ["image", "when", "size", "gap"],
    keys: ["keys", "when", "gap"],
    badge: ["badge", "when", "gap"],
    behind: ["fill", "line", "radius", "when"],
    lines: ["lines", "gap"],
    first: ["first", "gap"],
}

const fail = (message) => { throw new Error(`RichChooser: "row" of a look: ${message}`) }

/** A size has to be a number, or the name of one in the look. */
function checkSize(size, look, where) {
    if (typeof (typeof size === "string" ? look[size] : size) !== "number") fail(`the size ${JSON.stringify(size)} of ${where} is no number and no size of the look`)
}

function checkFields(part, kind) {
    for (const name of Object.keys(part)) if (!FIELDS[kind].includes(name)) fail(`"${name}" is not known here. There are: ${FIELDS[kind].join(", ")}`)
    if (typeof part.when === "string" && !Object.hasOwn(STATES, part.when)) fail(`there is no state "${part.when}". There are: ${Object.keys(STATES).join(", ")}`)
    if (typeof (part.gap ?? 0) !== "number") fail('"gap" must be a number')
}

function checkMark(mark, look) {
    const kind = MARKS.find((name) => mark?.[name])
    if (!kind) return fail(`a mark needs one of: ${MARKS.join(", ")}`)
    checkFields(mark, kind)
    if (mark.text || mark.image) checkSize(mark.size, look, `"${kind}"`)
}

/** @param {any} look A look with all that it extends */
function checkRow(look) {
    const { behind, slots } = look.row
    if (!Array.isArray(behind) || !Array.isArray(slots)) fail('"behind" and "slots" must be lists')
    for (const mark of behind) {
        checkFields(mark, "behind")
        if (!mark.fill && !mark.line) fail('a mark behind the row needs "fill" or "line"')
        if (mark.radius !== undefined) checkSize(mark.radius, look, '"radius"')
    }
    if (slots.filter((slot) => slot?.lines).length !== 1) fail('exactly one slot must have "lines"')
    for (const slot of slots) {
        const list = slot?.lines ? "lines" : slot?.first ? "first" : null
        if (!list) { checkMark(slot, look); continue }
        checkFields(slot, list)
        for (const mark of slot[list].flat()) checkMark(mark, look)
    }
}

module.exports = { checkRow }
