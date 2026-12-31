// The signs of a text come down, such as emoji.

"use strict"

const { between, box, signs } = require("../shapes.js")
const { falling } = require("../falling.js")

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ text: string }} options
 */
function emoji(size, random, { text }) {
    const found = signs(text).filter((sign) => sign.trim())
    if (!found.length) return []
    return falling(size, random, {
        count: 70, seconds: 4.5, screens: 1.6, drift: 0.06,
        make(index) {
            const textSize = between(random, 28, 64)
            return {
                element: { type: "text", asPicture: true, text: found[index % found.length], textSize, textAlignment: "center" },
                place: (point) => ({ frame: box(point, textSize * 1.6) }),
            }
        },
    })
}

module.exports = emoji
