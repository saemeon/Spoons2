// Grass grows at the lower edge, in two rows. Someone mows the row behind, then comes back and mows the one in
// front, and by then the first has begun to grow again.

"use strict"

const { many, between, choose, color } = require("../shapes.js")
const { worldOn } = require("../scene.js")
const { crossing } = require("../actors/crossing.js")
const { human, bodyOf } = require("../kinds/human/human.js")
const { mower: machine } = require("../kinds/mower.js")

const SPEED = 270
const GROWS = 3
const TUFTS = 80
const GREENS = ["#4f9a3a", "#5dab44", "#43882f", "#6cb84f"]
// So far ahead of whoever pushes it the mower cuts, and so far away the edge of the screen is at the start.
const BLADE = 75
const START = 260

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ style?: string }} options
 * @returns {import("../scene.js").Cast}
 */
function mower(size, random, { style }) {
    const { w, h } = worldOn(size)
    const scale = size.w / w
    const facing = random() < 0.5 ? 1 : -1
    const crosses = (w + 2 * START) / SPEED
    // When the mower is in the first row at the edge, and in the second one
    /** @type {{ up: number, high: number[], facing: 1 | -1, at: number }[]} */
    const rows = [{ up: 58, high: [105, 160], facing, at: GROWS - 0.4 }, { up: 0, high: [42, 66], facing: facing > 0 ? -1 : 1, at: GROWS - 0.4 + crosses }]
    const end = GROWS + 2 * crosses + 0.6

    const grass = rows.map(({ up, high, facing: way, at }) => many(TUFTS, (index) => {
        const x = w * (index + between(random, 0, 1)) / TUFTS
        const tall = between(random, high[0], high[1])
        const blades = 5
        // From the ground up one side of each blade, and down the other
        const outline = many(blades, (blade) => {
            const left = (blade - blades / 2) * 9
            const lean = between(random, -13, 13)
            const top = tall * between(random, 0.7, 1)
            return [[left, 0], [left + 4.5 + lean, -top], [left + 9, 0]]
        }).flat()
        const grown = (share) => ({ transformation: { m11: scale, m12: 0, m21: 0, m22: scale * share, tX: x * scale, tY: (h - up + 3) * scale } })
        const cut = at + (START + (way > 0 ? x : w - x) - BLADE) / SPEED
        const short = 26 / tall
        return {
            element: { type: "segments", action: "fill", closed: true, coordinates: outline.map(([a, b]) => ({ x: a, y: b })), fillColor: color(choose(random, GREENS), 1), ...grown(0.001) },
            steps: [
                { at: between(random, 0, 0.7), seconds: GROWS - 0.9, curve: /** @type {const} */ ("easeOut"), to: grown(1) },
                { at: cut, seconds: 0.09, curve: /** @type {const} */ ("linear"), to: grown(short) },
                { at: cut + 0.5, seconds: end - cut - 0.5, curve: /** @type {const} */ ("linear"), to: grown(short + (end - cut) * 0.035) },
                { at: end, seconds: 1, curve: /** @type {const} */ ("easeIn"), to: grown(0.001) },
            ],
        }
    }))
    // What the row behind stands on
    const ground = (share) => ({ frame: { x: 0, y: size.h - (rows[0].up + 4) * scale * share, w: size.w, h: (rows[0].up + 8) * scale } })
    const lawn = { element: { type: "rectangle", action: "fill", fillColor: color("#4a8f36", 1), ...ground(-0.2) }, steps: [
        { at: 0, seconds: 1.2, curve: /** @type {const} */ ("easeOut"), to: ground(1) }, { at: end, seconds: 1, curve: /** @type {const} */ ("easeIn"), to: ground(-0.2) },
    ] }
    // Cut grass flies up behind the blade.
    const bits = rows.map(({ up, facing: way, at }) => many(70, () => {
        const x = w * random()
        const cut = at + (START + (way > 0 ? x : w - x) - BLADE) / SPEED
        const [high, back] = [between(random, 45, 120), -way * between(random, 10, 70)]
        const place = (dx, dy, turn) => ({ transformation: { m11: Math.cos(turn) * scale, m12: Math.sin(turn) * scale, m21: -Math.sin(turn) * scale, m22: Math.cos(turn) * scale, tX: (x + dx) * scale, tY: (h - up + dy) * scale } })
        const green = choose(random, GREENS)
        const look = (alpha) => ({ fillColor: color(green, alpha) })
        return {
            element: { type: "segments", action: "fill", closed: true, coordinates: [[-6, -1.5], [6, -1], [6, 1], [-6, 1.5]].map(([a, b]) => ({ x: a, y: b })), ...look(0), ...place(0, -20, 0) },
            steps: [
                { at: cut - 0.02, seconds: 0.02, to: look(1) },
                { at: cut, seconds: 0.3, curve: /** @type {const} */ ("easeOut"), to: place(back * 0.6, -high, 1) },
                { at: cut + 0.3, seconds: 0.35, curve: /** @type {const} */ ("easeIn"), to: place(back, -8, 2) },
                { at: cut + 0.65, seconds: 0.2, to: look(0) },
            ],
        }
    }))
    const kind = human(random, { body: bodyOf(random, style, { isAdult: true }), uses: machine, speed: SPEED })
    // The same one comes back, so the clothes stay the same.
    const same = { ...kind, colors: [choose(random, /** @type {string[]} */ (/** @type {any} */ (kind).colors))], reach: START - 20 }
    const mows = rows.map(({ up, facing: way, at }) => {
        const behind = START + at * SPEED
        return crossing(same, { x: way > 0 ? -behind : w + behind, y: h - up - 4, facing: way }, random)
    })
    return { parts: [lawn, ...grass[0], ...bits[0], ...grass[1], ...bits[1]], actors: mows }
}

module.exports = mower
