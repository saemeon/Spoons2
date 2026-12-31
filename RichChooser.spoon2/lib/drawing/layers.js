// A copy. Change drawing/layers.js and run `npm run drawing`.
// The layers of a look: a layer is a function that takes a context and returns canvas elements, and
// a look has it by its name or as the function itself. Pure.

"use strict"

/**
 * How a mistake in a layer names it.
 * @param {string | Function} entry
 * @param {number} index Its place in the look
 */
function nameOf(entry, index) {
    if (typeof entry === "string") return `layer "${entry}"`
    return `layer ${index + 1}${entry?.name ? ` "${entry.name}"` : ""}`
}

/**
 * The function of a layer. Throws when there is none of that name.
 * @param {string | Function} entry
 * @param {Record<string, any>} layers The layers by name
 * @returns {any}
 */
function layerOf(entry, layers) {
    const draw = typeof entry === "function" ? entry : layers[entry]
    if (!draw) throw new Error(`there is none of that name. There are: ${Object.keys(layers).join(", ")}`)
    return draw
}

/**
 * What a layer draws. Throws when that is not a list of elements.
 * @param {(context: any) => any} draw
 * @param {any} context
 * @returns {any[]}
 */
function elementsOf(draw, context) {
    const elements = draw(context)
    if (!Array.isArray(elements)) throw new Error("it returned no list of elements")
    if (elements.some((element) => typeof element !== "object" || element === null)) throw new Error("an element is not an object")
    return elements
}

const SELECTED = { text: "selectedText", symbol: "selectedText", dim: "selectedDim", match: "selectedMatch", accent: "selectedMatch" }

/**
 * The look for what is on the highlight: with the colours that its theme has for that.
 * @param {any} look
 * @returns {any}
 */
function onHighlight(look) {
    const own = Object.entries(SELECTED).filter(([, name]) => look.colors[name]).map(([name, selected]) => [name, look.colors[selected]])
    return own.length ? { ...look, colors: { ...look.colors, ...Object.fromEntries(own) } } : look
}

module.exports = { nameOf, layerOf, elementsOf, onHighlight }
