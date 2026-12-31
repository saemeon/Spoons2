// Pieces of paper of several shapes are thrown up from the lower corners. The air slows them down, and
// they sink, sway a little and turn over. A few long streamers are among them.

"use strict"

const { COLORS, many, between, choose, box } = require("../shapes.js")
const { flat } = require("../drawing/objects.js")
const { flown, sunk } = require("../flight.js")
const { smooth, radians } = require("../sprites/outline.js")

/** @typedef {import("../drawing/objects.js").Thing} Thing */

const COUNT = 170
// Seconds between two places of a piece. All pieces move at the same times, so that few changes are
// needed. A blend takes a little longer, so that nothing stands still when a change is late.
const TICK = 0.1
const BLEND = 1.3 * TICK
// So far below the screen is the end, for the longest streamer too.
const BELOW = 80

/** A layer of paper around 0, 0, by its width and height. @type {Record<string, (w: number, h: number) => object>} */
const SHAPES = {
    paper: (w, h) => ({ box: box({ x: -w / 2, y: -h / 2 }, w, h) }),
    dot: (w) => ({ box: box({ x: -w / 2, y: -w / 2 }, w), radius: w / 2 }),
    triangle: (w) => ({ outline: [[-w * 0.6, w * 0.5], [w * 0.6, w * 0.5], [0, -w * 0.6]] }),
    star: (w) => ({ outline: many(10, (index) => {
        const far = w * (index % 2 ? 0.35 : 0.85)
        return [far * Math.sin(index * Math.PI / 5), -far * Math.cos(index * Math.PI / 5)]
    }) }),
    // A ribbon in waves: down its left side and up its right one
    streamer(w, h) {
        const side = (x) => many(7, (index) => [x + (index % 2 ? 1 : -1) * w * 0.45, (index - 3) * h])
        return { outline: smooth([...side(-2.5), ...side(2.5).reverse()]) }
    },
}
// Of each ten pieces
const MIX = ["paper", "dot", "paper", "triangle", "paper", "star", "dot", "paper", "streamer", "paper"]

/** The matrix of a piece at a place, turned by some degrees. `side` is 1 for its front, -1 for its back, and 0 from the edge. */
function lying({ x, y }, degrees, side) {
    const [cos, sin] = [Math.cos(radians(degrees)), Math.sin(radians(degrees))]
    return { m11: cos, m12: sin, m21: -sin * side, m22: cos * side, tX: x, tY: y }
}

/**
 * How one piece lies some seconds after the start: it is thrown, slows down, and sinks with a soft
 * sway while it turns over.
 * @returns {(seconds: number) => ReturnType<typeof lying>}
 */
function wayOf({ w, h }, random, start) {
    const across = w * between(random, 0.05, 0.6)
    const way = { x: start.x ? -across : across, y: h * between(random, -0.15, 0.6) - start.y }
    const sink = h * between(random, 0.26, 0.4)
    const drift = w * between(random, -0.01, 0.01)
    const sway = w * between(random, 0.002, 0.009)
    // Radians a second, and where in its turn it begins
    const [swing, begin] = [between(random, 2, 3.5), between(random, 0, 2 * Math.PI)]
    const [roll, side] = [between(random, 3, 6.5), between(random, 0, 2 * Math.PI)]
    const [degrees, spin] = [between(random, 0, 360), between(random, -70, 70)]
    return (seconds) => lying({
        x: start.x + way.x * flown(seconds) + drift * seconds + sway * flown(seconds) * Math.sin(begin + swing * seconds),
        y: start.y + way.y * flown(seconds) + sink * sunk(seconds),
    }, degrees + spin * seconds, Math.cos(side + roll * seconds))
}

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {import("../timeline.js").Part[]}
 */
function confetti(size, random) {
    return many(COUNT, (index) => {
        const layer = SHAPES[MIX[Math.floor(index / 2) % MIX.length]](between(random, 9, 15), between(random, 12, 20))
        const way = wayOf(size, random, { x: index % 2 ? size.w : 0, y: size.h + BELOW })
        const steps = []
        let matrix = way(0)
        const element = flat({ w: 0, h: 0, layers: [{ ...layer, fill: choose(random, COLORS) }] }, matrix)[0]
        // Until it is out of sight again
        for (let tick = 1; tick === 1 || matrix.tY < size.h + BELOW; tick++) {
            matrix = way(tick * TICK)
            steps.push({ at: (tick - 1) * TICK, seconds: BLEND, curve: /** @type {const} */ ("linear"), to: { transformation: matrix } })
        }
        return { element, steps }
    })
}

module.exports = confetti
