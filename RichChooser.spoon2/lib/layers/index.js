// All layers by name, and how they are put together. A layer is a function that takes the
// context and returns canvas elements. A look names its layers from the bottom to the top.

"use strict"

const { onRows, layers: inList } = require("./list.js")
const { rows } = require("./rows.js")
const { layers: inField, lineOf } = require("./field.js")
const { oneLine } = require("../drawing/shapes.js")

/**
 * @typedef {object} Context What a layer gets
 * @property {any} geometry The rectangles, from `geometry.measure`
 * @property {any} state `text`, `rows`, `selected`, `hovered`, `hint`, `title`, `logo`, `footer`, `empty`, `placeholder`, `chips`, `fieldButtons`
 * @property {any} look Sizes and colours
 * @property {(text: string, font: object) => number} width Measures a text on one line
 * @property {(icon: any) => any} image Makes the image of an icon
 * @property {() => { found: any[], text: any }} [fieldLine] What is beside the text of the field, and where the text is. `compose` puts it there
 * @property {(part: string, run: () => any, fallback?: any) => any} [guard] Keeps a mistake to the part it is in. `compose` puts it there
 */

/** @type {Record<string, any>} */
const layers = { ...require("./panel.js"), ...inField, ...inList, rows, ...require("./footer.js") }

function nameOf(entry, index) {
    if (typeof entry === "string") return `layer "${entry}"`
    return `layer ${index + 1}${entry?.name ? ` "${entry.name}"` : ""}`
}

/** The elements of one layer. Throws when there is no such layer or it returns no list. */
function drawOne(entry, context) {
    const draw = typeof entry === "function" ? entry : layers[entry]
    if (!draw) throw new Error(`there is none of that name. There are: ${Object.keys(layers).join(", ")}`)
    const elements = draw(context)
    if (!Array.isArray(elements)) throw new Error("it returned no list of elements")
    for (const element of elements) {
        if (typeof element !== "object" || element === null) throw new Error("an element is not an object")
        if (element.button !== undefined && !element.frame) throw new Error("a button has no frame")
    }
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

module.exports = { layers, compose, placeText, onRows }
