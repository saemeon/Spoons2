// A storm: the sky goes dark, clouds and rain come, and lightning strikes three times.

"use strict"

const { many, between, box, color, drop } = require("../shapes.js")

/**
 * A strike of lightning at a time and a place. `size` is how thick its lines are, and `flash`
 * how brightly the screen lights up.
 * @typedef {{ at: number, x: number, bottom: number, size: number, flash: number }} Strike
 * @typedef {import("../timeline.js").Part} Part
 * @typedef {import("../timeline.js").Step} Step
 * @typedef {import("../shapes.js").Point} Point
 */

const END = 6.2
const CLOUDS = 22
const DROPS = 120

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {Part[]}
 */
function thunder(size, random) {
    const { w, h } = size
    // More than a second apart, as fast flashing can harm.
    const strikes = [
        { at: 0.9, x: w * between(random, 0.12, 0.3), bottom: h * 0.6, size: 0.55, flash: 0.22 },
        { at: 2.3, x: w * between(random, 0.42, 0.62), bottom: h, size: 1, flash: 0.5 },
        { at: 4, x: w * between(random, 0.7, 0.88), bottom: h * 0.92, size: 0.8, flash: 0.35 },
    ]
    return [
        sky(),
        ...many(CLOUDS, (index) => cloud(size, random, index, strikes)),
        light(strikes),
        ...many(DROPS, (index) => raindrop(size, random, index)),
        ...strikes.flatMap((strike) => lightning(size, random, strike)),
    ]
}

/**
 * The steps that light something up at each strike and make it dark again soon after.
 * @param {Strike[]} strikes
 * @param {Record<string, any>} dark Its attributes when it is dark
 * @param {(flash: number) => Record<string, any>} lit Its attributes when it is lit
 * @returns {Step[]}
 */
function flashes(strikes, dark, lit) {
    return strikes.flatMap(({ at, flash }) => /** @type {Step[]} */ ([
        { at, seconds: 0.05, to: lit(flash) },
        { at: at + 0.09, seconds: 0.6, curve: "easeOut", to: dark },
    ]))
}

/** An element that covers the whole screen. */
function cover(alpha) {
    return { type: "rectangle", action: "fill", ...alpha }
}

/** @returns {Part} */
function sky() {
    const dark = (alpha) => ({ fillColor: color("#070a14", alpha) })
    return {
        element: cover(dark(0)),
        steps: [{ at: 0, seconds: 0.7, to: dark(0.68) }, { at: END - 0.9, seconds: 0.9, to: dark(0) }],
    }
}

/** The light of the strikes on the whole screen. */
function light(strikes) {
    const bright = (alpha) => ({ fillColor: color("#cfdcff", alpha) })
    return { element: cover(bright(0)), steps: flashes(strikes, bright(0), bright) }
}

/** @returns {Part} */
function cloud({ w }, random, index, strikes) {
    // Round, as the gradient is: an oval would cut it off.
    const size = w * between(random, 0.2, 0.34)
    const start = { x: w * (index / (CLOUDS - 1)) - size / 2, y: -size * between(random, 0.5, 0.68) }
    const end = { x: start.x + w * between(random, 0.03, 0.09), y: start.y }
    const shade = (hex, alpha) => ({ fillGradientColors: [color(hex, alpha), color(hex, alpha * 0.8), color(hex, alpha * 0.3), color(hex, 0)] })
    const dark = shade("#2b3145", 0.95)
    const lit = (flash) => shade("#8d9cc9", 0.6 + 0.35 * flash)
    return {
        element: { type: "oval", action: "fill", fillGradient: "radial", ...shade("#2b3145", 0), frame: box(start, size) },
        steps: [
            { at: 0, seconds: 0.8, to: dark },
            { at: 0, seconds: END, curve: "linear", to: { frame: box(end, size) } },
            ...flashes(strikes, dark, lit),
            { at: END - 0.8, seconds: 0.8, to: shade("#2b3145", 0) },
        ],
    }
}

/** A drop that falls again and again. It goes back up while it is out of sight. */
function raindrop({ w, h }, random, index) {
    const x = w * between(random, 0, 1.15)
    const length = between(random, 35, 90)
    const seconds = 0.5 + 0.1 * (index % 3)
    const round = seconds + 0.1
    const first = 0.3 + (index % 12) / 20
    const above = drop(x, -length - 10, length)
    const below = drop(x, h + 10, length)
    /** @type {Step[][]} */
    const rounds = many(Math.floor((END - 1.4) / round), (count) => {
        const at = first + count * round
        return [
            { at, seconds, curve: "linear", to: below },
            { at: at + seconds + 0.05, seconds: 0, to: above },
        ]
    })
    return {
        element: { type: "segments", action: "stroke", strokeColor: color("#a9c4e6", between(random, 0.2, 0.5)), strokeWidth: 1.5, ...above },
        steps: rounds.flat(),
    }
}

/**
 * The lines of one strike: a trunk with twigs.
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {Strike} strike
 * @returns {Part[]}
 */
function lightning({ w, h }, random, { at, x, bottom, size }) {
    const line = (coordinates, width, hex, alpha) => ({
        element: { type: "segments", action: "stroke", coordinates, strokeWidth: width * size, strokeColor: color(hex, 0) },
        steps: flicker(at, (share) => ({ strokeColor: color(hex, alpha * share) })),
    })
    const trunk = jagged({ x, y: h * 0.04 }, { x: x + w * between(random, -0.1, 0.1), y: bottom }, 6, 0.2, random)
    const twigs = many(7, (index) => {
        const from = trunk[Math.floor(trunk.length * (0.12 + 0.1 * index))]
        const side = index % 2 ? 1 : -1
        const length = bottom * between(random, 0.12, 0.3)
        const to = { x: from.x + side * length * between(random, 0.5, 1), y: from.y + length * between(random, 0.6, 1) }
        return jagged(from, to, 4, 0.22, random)
    })
    // A soft glow, a brighter one, and the white core.
    return [
        line(trunk, 26, "#6f8cff", 0.16),
        line(trunk, 11, "#9db4ff", 0.4),
        line(trunk, 4, "#ffffff", 1),
        ...twigs.flatMap((twig) => [line(twig, 8, "#8aa3ff", 0.22), line(twig, 1.8, "#eef2ff", 0.9)]),
    ]
}

/**
 * The steps of a line that comes, nearly goes, comes back and fades. Only thin lines flicker,
 * not the screen.
 * @param {number} at
 * @param {(share: number) => Record<string, any>} look Its attributes at a share of its brightness
 * @returns {Step[]}
 */
function flicker(at, look) {
    return [
        { at, seconds: 0.04, to: look(1) },
        { at: at + 0.08, seconds: 0.05, to: look(0.35) },
        { at: at + 0.16, seconds: 0.04, to: look(0.95) },
        { at: at + 0.24, seconds: 0.55, to: look(0) },
    ]
}

/**
 * A jagged line between two points: each piece is bent in its middle, `depth` times, by at most
 * `bend` of its length.
 * @param {Point} from
 * @param {Point} to
 * @param {number} depth
 * @param {number} bend
 * @param {() => number} random
 * @returns {Point[]}
 */
function jagged(from, to, depth, bend, random) {
    if (!depth) return [from, to]
    const off = between(random, -bend, bend)
    const middle = {
        x: (from.x + to.x) / 2 + (to.y - from.y) * off,
        y: (from.y + to.y) / 2 - (to.x - from.x) * off,
    }
    const upper = jagged(from, middle, depth - 1, bend, random)
    const lower = jagged(middle, to, depth - 1, bend, random)
    return [...upper, ...lower.slice(1)]
}

module.exports = thunder
