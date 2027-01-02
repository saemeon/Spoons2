// All layers by name, and how they are put together. A layer is a function that takes the
// context and returns canvas elements. A look names its layers from the bottom to the top.

"use strict"

const { onRows, layers: inList } = require("./list.js")
const { rows } = require("./rows.js")
const { layers: inField, lineOf } = require("./field.js")
const { nameOf, layerOf, elementsOf } = require("../drawing/layers.js")
const { flat } = require("../drawing/objects.js")
const { text: textOf } = require("../drawing/elements.js")
const { oneLine } = require("../drawing/shapes.js")

/**
 * @typedef {object} Context What a layer gets
 * @property {any} geometry The rectangles, from `geometry.measure`
 * @property {any} state `text`, `composing`, `rows`, `selected`, `hovered`, `hint`, `title`, `logo`, `footer`, `empty`, `placeholder`, `chips`, `fieldButtons`
 * @property {any} look Sizes and colours
 * @property {(text: string, font: object) => number} width Measures a text on one line
 * @property {(icon: any, color?: string) => any} image Makes the image of an icon. A symbol gets the colour, without one that of the text
 * @property {() => { found: any[], text: any }} [fieldLine] What is beside the text of the field, and where the text is. `compose` puts it there
 * @property {(part: string, run: () => any, fallback?: any) => any} [guard] Keeps a mistake to the part it is in. `compose` puts it there
 */

/** @type {Record<string, any>} */
const layers = { ...require("./panel.js"), ...inField, ...inList, rows, ...require("./footer.js") }

/** The elements of one layer, and whether they are in the list. */
function drawOne(entry, context) {
    const draw = layerOf(entry, layers)
    const elements = elementsOf(draw, context)
    if (elements.some(({ button, frame }) => button !== undefined && !frame)) throw new Error("a button has no frame")
    return { elements, inList: draw.area === "list" }
}

/** What a layer gets: a text is measured as it is drawn, and the line of the field is worked out once for all layers. */
function prepare(given, guard) {
    let line
    const context = { ...given, guard, width: (text, font) => given.width(oneLine(text), font), fieldLine: () => line ??= lineOf(context) }
    return context
}

/** Where the text of the search field goes, for the native field. */
const placeText = (given, guard) => prepare(given, guard).fieldLine().text

/** The text of the search field, for when no native field shows it. */
function typed(given, guard) {
    const { state: { text }, look } = given
    const field = placeText(given, guard)
    return text ? flat(textOf(text, { w: field.w, height: field.h, size: look.fieldSize, color: look.colors.text }), field) : []
}

/**
 * Draws all layers of a look, one above the other. A layer that fails is left out.
 * @param {Context} given
 * @param {(part: string, run: () => any, fallback?: any) => any} guard
 * @returns {{ elements: any[], buttons: { id: any, frame: any }[] }} The canvas elements, and where the buttons are
 */
function compose(given, guard) {
    const context = prepare(given, guard)
    const elements = []
    const buttons = []
    let clipped = false
    context.look.layers.forEach((entry, index) => {
        const drawn = guard(nameOf(entry, index), () => drawOne(entry, context), null)
        if (!drawn) return
        if (drawn.inList !== clipped) {
            elements.push(drawn.inList ? { type: "rectangle", action: "clip", frame: context.geometry.list } : { type: "resetClip" })
            clipped = drawn.inList
        }
        for (const { button, ...element } of drawn.elements) {
            if (button !== undefined) buttons.push({ id: button, frame: element.frame })
            elements.push(element)
        }
    })
    if (clipped) elements.push({ type: "resetClip" })
    return { elements, buttons }
}

module.exports = { layers, compose, placeText, typed, onRows }
