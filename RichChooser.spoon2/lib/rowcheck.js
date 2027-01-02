// Checks how a look describes its rows, its header, its footer and the line of its field, so that a mistake shows
// when the chooser is made. Pure.

"use strict"

const { STATES } = require("./layers/slots.js")

const MARKS = ["text", "image", "keys", "badge", "checkbox", "buttons"]
const FIELDS = {
    text: ["text", "when", "size", "weight", "design", "color", "matched", "gap"],
    image: ["image", "when", "size", "gap"],
    keys: ["keys", "when", "gap"],
    badge: ["badge", "when", "gap"],
    checkbox: ["checkbox", "when", "gap"],
    buttons: ["buttons", "when", "gap"],
    behind: ["fill", "line", "radius", "when"],
    lines: ["lines", "align", "gap"],
    first: ["first", "gap"],
    input: ["input"],
}

/** @type {(name: string) => (message: string) => never} */
const failIn = (name) => (message) => { throw new Error(`RichChooser: "${name}" of a layout: ${message}`) }

/** A size has to be a number, or the name of one in the look. */
function checkSize(size, look, where, fail) {
    if (typeof (typeof size === "string" ? look[size] : size) !== "number") fail(`the size ${JSON.stringify(size)} of ${where} is no number and no size of the look`)
}

function checkFields(part, kind, fail) {
    for (const name of Object.keys(part)) if (!FIELDS[kind].includes(name)) fail(`"${name}" is not known here. There are: ${FIELDS[kind].join(", ")}`)
    if (typeof part.when === "string" && !Object.hasOwn(STATES, part.when)) fail(`there is no state "${part.when}". There are: ${Object.keys(STATES).join(", ")}`)
    if (typeof (part.gap ?? 0) !== "number") fail('"gap" must be a number')
}

function checkMark(mark, look, fail, kinds) {
    const kind = MARKS.find((name) => mark?.[name])
    if (!kind || !kinds.includes(kind)) return fail(`a mark needs one of: ${kinds.join(", ")}`)
    checkFields(mark, kind, fail)
    if (mark.text || mark.image) checkSize(mark.size, look, `"${kind}"`, fail)
}

/**
 * Checks the slots of a part of the panel.
 * @param {any} slots
 * @param {any} look A look with all that it extends
 * @param {"row" | "header" | "footer" | "field"} name
 */
function checkSlots(slots, look, name) {
    const fail = failIn(name)
    const middle = name === "field" ? "input" : "lines"
    const inLines = MARKS.filter((kind) => kind !== "buttons")
    const alone = name === "row" || name === "header" ? inLines : MARKS
    if (!Array.isArray(slots)) fail('"slots" must be a list')
    if (slots.filter((slot) => slot?.[middle]).length !== 1) fail(`exactly one slot must have "${middle}"`)
    for (const slot of slots) {
        if (slot?.[middle]) {
            checkFields(slot, middle, fail)
            if (!["left", "center"].includes(slot.align ?? "left")) fail('"align" must be "left" or "center"')
            if (slot.lines) for (const mark of slot.lines.flat()) checkMark(mark, look, fail, inLines)
        } else if (slot?.first) {
            checkFields(slot, "first", fail)
            for (const mark of slot.first) checkMark(mark, look, fail, alone)
        } else checkMark(slot, look, fail, alone)
    }
    // The native field lies over what is at its left, and would take the click.
    const left = slots.slice(0, slots.findIndex((slot) => slot[middle]))
    if (name === "field" && left.some((slot) => [slot, ...slot.first ?? []].some((mark) => mark.buttons))) fail("buttons can only be at the right of the text")
}

/** @param {any} look A look with all that it extends */
function checkRow(look) {
    const fail = failIn("row")
    const { behind, slots } = look.row
    if (!Array.isArray(behind) || !Array.isArray(slots)) fail('"behind" and "slots" must be lists')
    for (const mark of behind) {
        checkFields(mark, "behind", fail)
        if (!mark.fill && !mark.line) fail('a mark behind the row needs "fill" or "line"')
        if (mark.radius !== undefined) checkSize(mark.radius, look, '"radius"', fail)
    }
    checkSlots(slots, look, "row")
}

module.exports = { checkRow, checkSlots }
