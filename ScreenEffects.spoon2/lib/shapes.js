// Small helpers that several effects share.

"use strict"

/** @typedef {{ x: number, y: number }} Point */

const COLORS = ["#ff5e5b", "#ffc145", "#3ddc97", "#4d9de0", "#b07bff", "#ff8fd2"]

// How far rain goes to the left while it falls by 1.
const SLANT = 0.12

/**
 * A list of `count` things, each made from its index.
 * @template T
 * @param {number} count
 * @param {(index: number) => T} make
 * @returns {T[]}
 */
function many(count, make) {
    return Array.from({ length: count }, (_, index) => make(index))
}

/** A random number from `low` to `high`. */
function between(random, low, high) {
    return low + (high - low) * random()
}

/**
 * A number, or `[low, high]` for a random one between them.
 * @typedef {number | [number, number]} Range
 */

/**
 * The number of a range.
 * @param {() => number} random
 * @param {Range} range
 */
function pick(random, range) {
    return Array.isArray(range) ? between(random, range[0], range[1]) : range
}

/**
 * One of a list.
 * @template T
 * @param {() => number} random
 * @param {T[]} list
 */
function choose(random, list) {
    return list[Math.min(list.length - 1, Math.floor(random() * list.length))]
}

/**
 * The signs of a text. An emoji of several characters is one sign.
 * @param {string} text
 */
function signs(text) {
    return [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text)].map(({ segment }) => segment)
}

function color(hex, alpha) {
    return { hex, alpha }
}

/** A frame with its upper left corner at a point. */
function box({ x, y }, w, h = w) {
    return { x, y, w, h }
}

/** A square frame with its middle at a point. */
function around({ x, y }, size) {
    return { x: x - size / 2, y: y - size / 2, w: size, h: size }
}

/** A drop of rain as a line. `x` is where its path crosses the upper edge of the screen, so all drops fall along the same slant. */
function drop(x, y, length) {
    const end = y + length
    return { coordinates: [{ x: x - y * SLANT, y }, { x: x - end * SLANT, y: end }] }
}

module.exports = { COLORS, many, between, pick, choose, signs, color, box, around, drop }
