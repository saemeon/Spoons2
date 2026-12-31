// Hearts rise from the lower edge, sway, and beat once in a while.

"use strict"

const { many, between, choose, color } = require("../shapes.js")
const { smooth } = require("../sprites/outline.js")

const COUNT = 46
const REDS = ["#ff4d6d", "#ff758f", "#e5383b", "#ff8fab", "#c9184a"]
const STEP = 0.55
const HEART = smooth([[0, -13], [-6, -24], [-19, -29], [-31, -21], [-32, -6], [-22, 10], [0, 30], [22, 10], [32, -6], [31, -21], [19, -29], [6, -24]])

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {import("../timeline.js").Part[]}
 */
function hearts({ w, h }, random) {
    return many(COUNT, (index) => {
        const large = h / 1100 * between(random, 0.7, 2.2)
        const x = w * ((index * 0.618) % 1)
        const [seconds, at, sways, phase] = [between(random, 4.5, 7), between(random, 0, 3.2), h * between(random, 0.02, 0.06), random() * 6]
        const steps = Math.ceil(seconds / STEP)
        const place = (step) => {
            const beats = large * (step % 4 === 3 ? 1.22 : 1)
            const lean = 0.18 * Math.cos(phase + step * 0.8)
            return { transformation: { m11: Math.cos(lean) * beats, m12: Math.sin(lean) * beats, m21: -Math.sin(lean) * beats, m22: Math.cos(lean) * beats,
                tX: x + sways * Math.sin(phase + step * 0.8), tY: h + 80 * large - (h + 170 * large) * step / steps } }
        }
        return {
            element: { type: "segments", action: "fill", closed: true, coordinates: HEART, fillColor: color(choose(random, REDS), between(random, 0.82, 1)), ...place(0) },
            steps: many(steps, (step) => ({ at: at + step * seconds / steps, seconds: seconds / steps, curve: /** @type {const} */ ("linear"), to: place(step + 1) })),
        }
    })
}

module.exports = hearts
