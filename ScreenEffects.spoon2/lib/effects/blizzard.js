// Much snow falls, lies on the windows, and covers the lower part of the screen. Then it melts.

"use strict"

const { many, between, box, color } = require("../shapes.js")
const { smooth } = require("../sprites/outline.js")
const { ledges } = require("../ledges.js")

const FALLS = 13
const FLAKES = 300
const LIES = 2
const MELTS = 2.5
// How high each layer gets, as a share of the screen, and its colour. The last one is in front.
const LAYERS = /** @type {const} */ ([[0.4, "#d6e2f0"], [0.32, "#e8f0f9"], [0.24, "#ffffff"]])
const LINEAR = /** @type {const} */ ("linear")

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ windows?: () => import("../ledges.js").Frame[] }} options
 * @returns {import("../timeline.js").Part[]}
 */
function blizzard(size, random, { windows = () => [] }) {
    const { w, h } = size
    const melts = FALLS + LIES
    const flakes = many(FLAKES, () => {
        const width = h / 1100 * between(random, 4, 15)
        const seconds = between(random, 2.2, 3.8)
        const at = random() * (FALLS - seconds)
        const start = { x: w * between(random, -0.35, 1), y: -30 }
        // The wind blows to the right.
        const end = { x: start.x + w * between(random, 0.2, 0.4), y: h + 30 }
        return {
            element: { type: "oval", action: "fill", fillColor: color("#ffffff", between(random, 0.7, 1)), frame: box(start, width),
                withShadow: true, shadow: { blurRadius: 3, color: { alpha: 0.35 }, offset: { x: 0, y: 0 } } },
            steps: [{ at, seconds, curve: LINEAR, to: { frame: box(end, width) } }],
        }
    })
    const drifts = LAYERS.map(([share, hex]) => {
        const [phase, waves] = [random() * 6, between(random, 1.2, 2)]
        const tops = many(13, (index) => [w * (index - 0.5) / 12, -h * share * (1 + 0.16 * Math.sin(phase + 2 * Math.PI * waves * index / 12) + between(random, -0.03, 0.03))])
        const place = (up) => ({ transformation: { m11: 1, m12: 0, m21: 0, m22: up, tX: 0, tY: h + 12 } })
        return {
            element: { type: "segments", action: "fill", closed: true, fillColor: color(hex, 1), coordinates: smooth([...tops, [w * 1.06, 30], [-w * 0.06, 30]]), ...place(0.001) },
            steps: [{ at: 1.5, seconds: FALLS - 1.5, curve: LINEAR, to: place(1) }, { at: melts, seconds: MELTS, curve: /** @type {const} */ ("easeIn"), to: place(0.001) }],
        }
    })
    // It hangs a little over the edge of a window.
    const caps = ledges(windows(), size, { wide: 60, above: 30, below: h * 0.2 }).map(({ left, right, y }) => {
        const count = Math.max(3, Math.round((right - left) / 70))
        const high = Math.min(34, 12 + (right - left) / 16) * h / 1100
        const tops = many(count, (index) => [left + (right - left) * (index + 0.5) / count, -high * between(random, 0.75, 1.1)])
        const drops = many(count, (index) => [right - (right - left) * (index + 0.5) / count, high * between(random, 0.15, 0.42)])
        const place = (up) => ({ transformation: { m11: 1, m12: 0, m21: 0, m22: up, tX: 0, tY: y } })
        return {
            element: { type: "segments", action: "fill", closed: true, fillColor: color("#ffffff", 1), coordinates: smooth([[left - 5, 2], ...tops, [right + 5, 2], ...drops]), ...place(0.001),
                withShadow: true, shadow: { blurRadius: 4, color: { alpha: 0.35 }, offset: { x: 0, y: 1 } } },
            steps: [{ at: 1.5, seconds: FALLS * 0.7, curve: LINEAR, to: place(1) }, { at: melts, seconds: MELTS * 0.7, curve: /** @type {const} */ ("easeIn"), to: place(0.001) }],
        }
    })
    return [...caps, ...flakes.slice(FLAKES / 2), ...drifts, ...flakes.slice(0, FLAKES / 2)]
}

module.exports = blizzard
