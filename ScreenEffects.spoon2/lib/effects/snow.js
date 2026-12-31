// White flakes sink slowly and drift to the side.

"use strict"

const { between, box, color } = require("../shapes.js")
const { falling } = require("../falling.js")

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 */
function snow(size, random) {
    return falling(size, random, {
        count: 160, seconds: 8, screens: 1.2, drift: 0.12,
        make() {
            const width = between(random, 4, 12)
            return {
                element: {
                    type: "oval", action: "fill", fillColor: color("#ffffff", between(random, 0.6, 1)),
                    // Without a shadow, a flake cannot be seen over a white window.
                    withShadow: true, shadow: { blurRadius: 3, color: { alpha: 0.35 }, offset: { x: 0, y: 0 } },
                },
                place: (point) => ({ frame: box(point, width) }),
            }
        },
    })
}

module.exports = snow
