// Drops fall fast, all along the same slant.

"use strict"

const { between, color, drop } = require("../shapes.js")
const { falling } = require("../falling.js")

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 */
function rain(size, random) {
    return falling(size, random, {
        count: 220, seconds: 3.5, screens: 4, drift: 0,
        make() {
            const length = between(random, 25, 60)
            return {
                element: { type: "segments", action: "stroke", strokeColor: color("#8fb8de", between(random, 0.4, 0.8)), strokeWidth: 1.5 },
                place: ({ x, y }) => drop(x, y, length),
            }
        },
    })
}

module.exports = rain
