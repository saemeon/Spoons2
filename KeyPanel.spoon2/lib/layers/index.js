// All layers by name, and how they are put together. A layer is a function that takes the
// context and returns canvas elements. A look names its layers from the bottom to the top.

"use strict"

const { onTiles, layers: onEach } = require("./tiles.js")
const { nameOf, layerOf, elementsOf } = require("../drawing/layers.js")

/**
 * @typedef {object} Context What a layer gets
 * @property {any} places The rectangles, from `geometry.measure`
 * @property {any} state `title`, `lines`, `rows`, `keys`, `selected`
 * @property {any} look Sizes and colours
 * @property {(icon: any, color?: string) => any} image Makes the image of an icon, a symbol in the colour
 */

/** @type {Record<string, any>} */
const layers = { ...require("./panel.js"), ...onEach }

/**
 * Draws all layers of a look, one above the other. A layer that fails is left out.
 * @param {Context} context
 * @param {(part: string, run: () => any, fallback?: any) => any} guard
 * @returns {any[]} The canvas elements
 */
function compose(context, guard) {
    return context.look.layers.flatMap((entry, index) => guard(nameOf(entry, index), () => elementsOf(layerOf(entry, layers), context), []))
}

module.exports = { layers, compose, onTiles }
