// Pieces of paper of several shapes fly from the lower corners up. Then they sink as leaves do: to
// and fro, and over from one side to the other. A few long streamers are among them.

"use strict"

const { COLORS, many, between, choose, box } = require("../shapes.js")
const { flat } = require("../drawing/objects.js")
const { smooth, radians } = require("../sprites/outline.js")

/** @typedef {import("../drawing/objects.js").Thing} Thing */

const COUNT = 170
const SWINGS = 5
// Seconds on the way up, and of one swing. The pieces of a pace move together, so that few changes
// are needed, but no two paces turn over at the same time.
const PACES = many(6, (index) => ({ up: 0.6 + 0.05 * index, swing: 0.48 + 0.04 * index }))
// How far a piece goes to each side of its way, as a share of the width
const SWAY = 0.018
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

/** The matrix of a piece at a place, turned by some degrees. `side` is 1 for its front and -1 for its back. */
function lying({ x, y }, degrees, side) {
    const [cos, sin] = [Math.cos(radians(degrees)), Math.sin(radians(degrees))]
    return { m11: cos, m12: sin, m21: -sin * side, m22: cos * side, tX: x, tY: y }
}

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {import("../timeline.js").Part[]}
 */
function confetti({ w, h }, random) {
    return many(COUNT, (index) => {
        const fromLeft = index % 2 === 0
        const across = w * between(random, 0.05, 0.55)
        const top = { x: fromLeft ? across : w - across, y: h * between(random, 0.05, 0.55) }
        const layer = SHAPES[MIX[Math.floor(index / 2) % MIX.length]](between(random, 9, 15), between(random, 12, 20))
        const fill = choose(random, COLORS)
        const tilt = between(random, 15, 55) * (random() < 0.5 ? -1 : 1)
        const drift = w * between(random, -0.05, 0.05)
        const { up, swing: seconds } = choose(random, PACES)

        // Each swing goes to the other side of its way, and turns the piece over.
        const swing = (count) => {
            const share = count / SWINGS
            const side = count % 2 ? -1 : 1
            const place = { x: top.x + drift * share + side * w * SWAY, y: top.y + (h + BELOW - top.y) * share }
            return { at: up + (count - 1) * seconds, seconds, to: { transformation: lying(place, side * tilt, side) } }
        }
        return {
            element: flat({ w: 0, h: 0, layers: [{ ...layer, fill }] }, lying({ x: fromLeft ? 0 : w, y: h + BELOW }, 0, -1))[0],
            steps: [
                { at: 0, seconds: up, curve: "easeOut", to: { transformation: lying({ x: top.x + w * SWAY, y: top.y }, tilt, 1) } },
                ...many(SWINGS, (index) => swing(index + 1)),
            ],
        }
    })
}

module.exports = confetti
