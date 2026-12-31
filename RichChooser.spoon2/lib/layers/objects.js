// An object: a list of layers in its own coordinates, such as a key cap, a badge or a sign. It is
// data, and does not know where it goes or how it moves. Ready-made ones are in elements.js. There are two ways to draw it: `flat`,
// among the other elements of a canvas, or `whole`, as a canvas of its own inside another. Pure.

"use strict"

const { box, fill, text } = require("./shapes.js")

/** @typedef {import("./shapes.js").Frame} Frame */
/**
 * A layer has one of `box`, `outline`, `text`, `image` and `object`:
 * - `{ box: frame, radius }` and `{ outline: points }`, with `fill`, `border` and `borderWidth`. A
 *   point is `[x, y]`, or `{ x, y, c1x, c1y, c2x, c2y }` at the end of a curve
 * - `{ text, frame, size, color, align, font }`, on one line
 * - `{ image, frame }`
 * - `{ object, x, y }`: another object, with its 0, 0 at this place
 *
 * `shadow` is that of the whole object. Only `whole` draws it, and not that of an object inside.
 * @typedef {{ w: number, h: number, layers: Record<string, any>[], shadow?: { blur: number, color: string, x: number, y: number } }} Thing
 *
 * @typedef {{ m11: number, m12: number, m21: number, m22: number, tX: number, tY: number }} Matrix
 */

/** The inside and the edge of a shape. Without a `fill` there is only the edge. */
const paint = ({ fill: inside, border, borderWidth = 1 }) => ({
    ...border ? { action: inside ? "strokeAndFill" : "stroke", strokeColor: border, strokeWidth: borderWidth } : { action: inside ? "fill" : "skip" },
})

/** The canvas element of each kind of layer. */
const kinds = {
    box: (layer) => ({ ...layer.fill ? fill(layer.box, layer.fill, layer.radius) : { type: "rectangle", frame: layer.box, roundedRectRadii: layer.radius ?? 0 }, ...paint(layer) }),
    outline: (layer) => ({
        type: "segments", closed: true, ...layer.fill ? { fillColor: layer.fill } : {}, ...paint(layer),
        coordinates: layer.outline.map((point) => Array.isArray(point) ? { x: point[0], y: point[1] } : point),
    }),
    text: ({ text: value, frame, size, color, align = "center", font }) => text(value, frame, size, color, { textAlignment: align, ...font }),
    image: ({ image, frame }) => ({ type: "image", image, frame }),
}

function kindOf(layer) {
    const names = [...Object.keys(kinds), "object"]
    const kind = names.find((name) => name in layer)
    if (!kind) throw new Error(`a layer of an object needs one of: ${names.join(", ")}`)
    return kind
}

const elementOf = (layer) => kinds[kindOf(layer)](layer)

const movedFrame = (frame, dx, dy) => box(frame.x + dx, frame.y + dy, frame.w, frame.h)
const movedPoint = (point, dx, dy) => Array.isArray(point)
    ? [point[0] + dx, point[1] + dy]
    : Object.fromEntries(Object.entries(point).map(([key, value]) => [key, value + (key.endsWith("x") ? dx : dy)]))

function movedLayer(layer, dx, dy) {
    const kind = kindOf(layer)
    if (kind === "outline") return { ...layer, outline: layer.outline.map((point) => movedPoint(point, dx, dy)) }
    const key = kind === "box" ? "box" : "frame"
    return { ...layer, [key]: movedFrame(layer[key], dx, dy) }
}

/** The layers of an object, with those of the objects in it in their place. */
const spread = ({ layers }) => layers.flatMap((layer) => kindOf(layer) === "object"
    ? spread(layer.object).map((inner) => movedLayer(inner, layer.x, layer.y))
    : [layer])

/**
 * The elements of an object, to be put among others.
 * @param {Thing} thing
 * @param {{ x: number, y: number } | Matrix} at Where its 0, 0 goes, or a matrix, which can be animated
 * @returns {any[]}
 */
function flat(thing, at) {
    const layers = spread(thing)
    if ("m11" in at) return layers.map((layer) => ({ ...elementOf(layer), transformation: at }))
    return layers.map((layer) => elementOf(movedLayer(layer, at.x, at.y)))
}

/**
 * The one element that draws an object as a whole, so that it moves and fades as one.
 * @param {Thing} thing
 * @param {any} canvas One that holds the elements of `flat(thing, { x: 0, y: 0 })`
 * @param {Matrix} matrix
 */
function whole({ w, h, shadow }, canvas, matrix) {
    return {
        type: "canvas", canvas, frame: box(0, 0, w, h), transformation: matrix,
        ...shadow ? { withShadow: true, shadow: { blurRadius: shadow.blur, color: shadow.color, offset: { x: shadow.x, y: shadow.y } } } : {},
    }
}

/**
 * What differs in the elements of an object that has changed, such as an outline that waves.
 * @param {any[]} before
 * @param {any[]} after As many elements
 * @returns {[number, string, any][]} The index of an element, a key and its new value
 */
function changes(before, after) {
    return after.flatMap((element, index) => Object.entries(element)
        .filter(([key, value]) => JSON.stringify(value) !== JSON.stringify(before[index][key]))
        .map(([key, value]) => /** @type {[number, string, any]} */ ([index, key, value])))
}

/** A place, a size and a direction as a matrix. `facing` -1 mirrors it. */
const matrix = ({ x, y, scale = 1, facing = 1 }) => ({ m11: scale * facing, m12: 0, m21: 0, m22: scale, tX: x, tY: y })

/**
 * An object with a dark copy of its shapes below it: a shadow with a sharp edge.
 * @param {Thing} thing
 * @param {{ color: string, x: number, y: number }} shade
 * @returns {Thing}
 */
function shaded(thing, { color, x, y }) {
    const dark = spread(thing).filter((layer) => layer.box || layer.outline)
        .map((layer) => ({ ...movedLayer(layer, x, y), fill: layer.fill && color, border: layer.border && color }))
    return { ...thing, layers: [...dark, ...thing.layers] }
}

module.exports = { flat, whole, changes, matrix, shaded }
