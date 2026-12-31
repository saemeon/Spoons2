// Where the sparks of a burst fly, for each shape of fireworks.

"use strict"

const { many, between } = require("./shapes.js")

/**
 * Where a spark ends, seen from the middle of the burst: 1 is as far as the burst reaches, and y
 * grows downwards. The `inner` sparks have the second colour.
 * @typedef {{ x: number, y: number, inner: boolean }} Direction
 */

/**
 * `count` things around a circle, each made from its angle in radians and its index.
 * @template T
 * @param {number} count
 * @param {(angle: number, index: number) => T} make
 */
function circle(count, make) {
    return many(count, (index) => make((2 * Math.PI * index) / count, index))
}

/** @returns {Direction[]} */
function heart() {
    return circle(44, (angle) => ({
        x: Math.sin(angle) ** 3,
        y: -(13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle)) / 16,
        inner: false,
    }))
}

/**
 * A tilted ring around a small ball.
 * @returns {Direction[]}
 */
function ring(random) {
    const tilt = between(random, -0.6, 0.6)
    const outer = circle(30, (angle) => {
        const [x, y] = [Math.cos(angle) * 1.15, Math.sin(angle) * 0.35]
        return { x: x * Math.cos(tilt) - y * Math.sin(tilt), y: x * Math.sin(tilt) + y * Math.cos(tilt), inner: false }
    })
    const ball = circle(14, (angle) => ({ x: Math.cos(angle) * 0.5, y: Math.sin(angle) * 0.5, inner: true }))
    return [...outer, ...ball]
}

/**
 * A ball: seen from the front, its sparks end at all distances.
 * @returns {Direction[]}
 */
function ball(count, random) {
    return circle(count, (angle, index) => {
        const inner = index % 3 === 0
        const far = inner ? between(random, 0.35, 0.55) : between(random, 0.75, 1)
        return { x: Math.cos(angle) * far, y: Math.sin(angle) * far, inner }
    })
}

/**
 * A star with five points.
 * @returns {Direction[]}
 */
function star() {
    const corner = (index) => {
        const far = index % 2 ? 0.45 : 1.1
        return { x: far * Math.sin(index * Math.PI / 5), y: -far * Math.cos(index * Math.PI / 5) }
    }
    // Four sparks on each edge, from its first corner on
    return circle(40, (_, index) => {
        const [from, to, share] = [corner(Math.floor(index / 4)), corner(Math.floor(index / 4) + 1), index % 4 / 4]
        return { x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share, inner: false }
    })
}

/**
 * A few sparks, about equally far.
 * @returns {Direction[]}
 */
function few(count, random) {
    const turn = between(random, 0, 1)
    return circle(count, (angle) => {
        const far = between(random, 0.8, 1)
        return { x: Math.cos(angle + turn) * far, y: Math.sin(angle + turn) * far, inner: false }
    })
}

/** How many sparks the kinds with few of them have. `small` is what a spark of `split` becomes. */
const FEW = { palm: 11, split: 9, small: 8 }

/**
 * @param {string} kind "heart", "star", "ring", "willow", "palm", "split", "small" or "ball"
 * @param {() => number} random
 * @returns {Direction[]}
 */
function directions(kind, random) {
    if (kind === "heart") return heart()
    if (kind === "star") return star()
    if (kind === "ring") return ring(random)
    if (kind in FEW) return few(FEW[kind], random)
    return ball(kind === "willow" ? 40 : 60, random)
}

module.exports = { directions }
