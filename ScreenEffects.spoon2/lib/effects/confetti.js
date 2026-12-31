// Pieces of paper fly from the lower corners up, then sink past the lower edge.

"use strict"

const { COLORS, many, between, box } = require("../shapes.js")

const COUNT = 140
const UP = 0.7
const DOWN = 2.2

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {import("../timeline.js").Part[]}
 */
function confetti({ w, h }, random) {
    return many(COUNT, (index) => {
        const left = index % 2 === 0
        const across = w * between(random, 0.05, 0.55)
        const x = left ? across : w - across
        const [width, height] = [between(random, 7, 13), between(random, 10, 18)]
        const start = { x: left ? 0 : w, y: h }
        const top = { x, y: h * between(random, 0.05, 0.55) }
        const end = { x: x + w * between(random, -0.05, 0.05), y: h + 40 }
        const degrees = between(random, -720, 720)
        return {
            element: { type: "rectangle", action: "fill", fillColor: COLORS[index % COLORS.length], frame: box(start, width, height), rotation: 0 },
            steps: [
                { at: 0, seconds: UP, curve: "easeOut", to: { frame: box(top, width, height), rotation: degrees * 0.3 } },
                { at: UP, seconds: DOWN, curve: "easeIn", to: { frame: box(end, width, height), rotation: degrees } },
            ],
        }
    })
}

module.exports = confetti
