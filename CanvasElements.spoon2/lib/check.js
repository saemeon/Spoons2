// Says what is wrong with a setting, in place of drawing nothing. Pure.

"use strict"

const isNumber = (value) => Number.isFinite(value)
const isObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value)
const isColor = (value) => typeof value === "string" ? /^#?([\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/i.test(value) : isObject(value)
const isPoint = (value) => Array.isArray(value) ? value.length === 2 && value.every(isNumber) : isObject(value) && Object.values(value).every(isNumber) && "x" in value && "y" in value
const hasNumbers = (value, names) => (typeof value === "object" && value !== null) && names.every((name) => isNumber(value[name]))

/** What a setting must be: a test, and the words for it. @param {(value: any) => boolean} test @param {string} words */
const rule = (test, words) => ({ test, words })

const COLOR = rule(isColor, 'a colour such as "#FF9500" or "#FF950080"')
const NUMBER = rule(isNumber, "a number")
const LENGTH = rule((value) => isNumber(value) && value >= 0, "a number from 0 on")
const ABOVE = rule((value) => isNumber(value) && value > 0, "a number above 0")
const FRAME = rule((value) => hasNumbers(value, ["x", "y", "w", "h"]), "a frame { x, y, w, h }")
const TEXT = rule((value) => typeof value === "string" || isNumber(value), "a text")
const ALIGN = rule((value) => ["left", "center", "right"].includes(value), '"left", "center" or "right"')
const SIDE = rule((value) => ["start", "center", "end"].includes(value), '"start", "center" or "end"')
const PADDING = rule((value) => (isNumber(value) && value >= 0) || (hasNumbers(value, ["x", "y"]) && value.x >= 0 && value.y >= 0), "a number from 0 on, or { x, y }")
const FONT = rule(isObject, 'an object such as { textWeight: "bold" }')
const SHADOW = rule((value) => hasNumbers(value, ["blur", "x", "y"]) && value.blur >= 0 && isColor(value.color), "a shadow { blur, color, x, y }")
const FILL = rule((value) => Array.isArray(value) ? value.length > 1 && value.every(isColor) : isColor(value), `${COLOR.words}, or a list of two or more`)
const ALPHA = rule((value) => isNumber(value) && value >= 0 && value <= 1, "a number from 0 to 1")
const POINTS = rule((value) => Array.isArray(value) && value.length > 1 && value.every(isPoint), "a list of points such as [10, 20]")
const ANY = rule(() => true, "")

const SHAPE = { fill: FILL, border: COLOR, borderWidth: LENGTH, shadow: SHADOW }
const SIZE = { w: LENGTH, h: LENGTH }

/** The settings of each ready-made element, and those it cannot be without. */
const styles = {
    framed: { known: { ...SHAPE, radius: LENGTH, padding: PADDING }, needed: [] },
    text: { known: { size: ABOVE, color: COLOR, w: LENGTH, height: ABOVE, align: ALIGN, font: FONT }, needed: ["size", "color"] },
    bar: { known: { fill: FILL, track: FILL, radius: LENGTH }, needed: ["fill", "track"] },
    row: { known: { gap: LENGTH, align: SIDE }, needed: [] },
    column: { known: { gap: LENGTH, align: SIDE }, needed: [] },
    keycap: { known: { ...SHAPE, radius: LENGTH, size: ABOVE, height: ABOVE, color: COLOR, w: LENGTH, padding: LENGTH, font: FONT }, needed: ["size", "height", "color"] },
}

/** The same for each kind of layer. */
const kinds = {
    box: { known: { box: FRAME, ...SHAPE, radius: LENGTH }, needed: ["box"] },
    outline: { known: { outline: POINTS, ...SHAPE }, needed: ["outline"] },
    text: { known: { text: TEXT, frame: FRAME, size: ABOVE, color: COLOR, align: ALIGN, font: FONT }, needed: ["text", "frame", "size", "color"] },
    image: { known: { image: ANY, frame: FRAME, alpha: ALPHA }, needed: ["frame"] },
    object: { known: { object: ANY, x: NUMBER, y: NUMBER }, needed: ["x", "y"] },
}

const fail = (message) => { throw new Error(`CanvasElements: ${message}`) }

/** Whether settings are known, there when needed, and what they must be. One that is null counts as left out. */
function settings(where, given, { known, needed }) {
    if (!isObject(given)) fail(`${where} needs an object with ${needed.length ? needed.join(", ") : "its settings"}`)
    for (const name of needed) if ((given[name] ?? null) === null) fail(`${where} needs "${name}", ${known[name].words}`)
    for (const [name, value] of Object.entries(given)) {
        if (!Object.hasOwn(known, name)) fail(`${where} has no setting "${name}". There are: ${Object.keys(known).join(", ")}`)
        const { test, words } = known[name]
        if ((value ?? null) !== null && !test(value)) fail(`"${name}" of ${where} must be ${words}`)
    }
}

/** A size may be anything that has w and h, such as the frame of a screen. */
const size = (where, given) => { if (!hasNumbers(given, ["w", "h"]) || given.w < 0 || given.h < 0) fail(`${where} needs a size { w, h }`) }

/**
 * Checks the settings of a ready-made element.
 * @param {"framed" | "text" | "keycap" | "bar" | "row" | "column"} name
 * @param {any} style
 */
const style = (name, style) => settings(name, style, styles[name])

/** @param {string} where @param {any} value */
const text = (where, value) => { if (!TEXT.test(value)) fail(`${where} needs a text`) }

/** @param {string} what @param {any} value */
const share = (what, value) => { if (!ALPHA.test(value)) fail(`${what} must be ${ALPHA.words}`) }

/**
 * Checks an object with all of its layers.
 * @param {any} thing
 * @param {string} [where]
 */
function object(thing, where = "an object") {
    if (!isObject(thing) || !Array.isArray(thing.layers)) fail(`${where} needs a list of layers`)
    settings(where, { w: thing.w, h: thing.h, shadow: thing.shadow }, { known: { ...SIZE, shadow: SHADOW }, needed: ["w", "h"] })
    for (const [index, layer] of thing.layers.entries()) {
        const inside = where === "an object" ? "" : ` in ${where}`
        const kind = isObject(layer) ? Object.keys(kinds).find((name) => name in layer) : undefined
        if (!kind) fail(`layer ${index + 1}${inside} needs one of: ${Object.keys(kinds).join(", ")}`)
        else settings(`layer ${index + 1} (${kind})${inside}`, layer, kinds[kind])
        if (kind === "object") object(layer.object, `the object of layer ${index + 1}${inside}`)
    }
}

/** @param {"row" | "column"} name @param {any} things */
function objects(name, things) {
    if (!Array.isArray(things)) fail(`${name} needs a list of objects`)
    for (const [index, thing] of things.entries()) object(thing, `object ${index + 1} of ${name}`)
}

/** A place, or a matrix. @param {string} where @param {any} at */
function place(where, at) {
    if (!hasNumbers(at, ["x", "y"]) && !hasNumbers(at, ["m11", "m12", "m21", "m22", "tX", "tY"])) fail(`${where} needs a place { x, y }`)
}

module.exports = { style, size, text, share, object, objects, place }
