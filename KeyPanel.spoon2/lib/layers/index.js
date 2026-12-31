// All layers by name, and how they are put together. A layer is a function that takes the
// context and returns canvas elements. A look names its layers from the bottom to the top.

"use strict"

const { onTiles, layers: onEach } = require("./tiles.js")

/**
 * @typedef {object} Context What a layer gets
 * @property {any} places The rectangles, from `geometry.measure`
 * @property {any} state `title`, `lines`, `rows`, `keys`, `selected`
 * @property {any} look Sizes and colours
 * @property {(icon: any) => any} image Makes the image of an icon
 */

/** @type {Record<string, any>} */
const layers = { ...require("./panel.js"), ...onEach }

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
    if (elements.some((element) => typeof element !== "object" || element === null)) throw new Error("an element is not an object")
    return elements
}

/**
 * Draws all layers of a look, one above the other. A layer that fails is left out.
 * @param {Context} context
 * @param {(part: string, run: () => any, fallback?: any) => any} guard
 * @returns {any[]} The canvas elements
 */
function compose(context, guard) {
    return context.look.layers.flatMap((entry, index) => guard(nameOf(entry, index), () => drawOne(entry, context), []))
}

module.exports = { layers, compose, onTiles }
