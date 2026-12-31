// The signs of a text come down, such as emoji.

"use strict"

const { between, box, signs } = require("../shapes.js")
const { glyph, ROOM } = require("../sprites/things.js")
const { falling } = require("../falling.js")

/**
 * @param {{ w: number, h: number }} screen
 * @param {() => number} random
 * @param {{ text: string }} options
 */
function emoji(screen, random, { text }) {
    const found = signs(text).filter((sign) => sign.trim())
    if (!found.length) return []
    return falling(screen, random, {
        count: 70, seconds: 4.5, screens: 1.6, drift: 0.06,
        make(index) {
            const size = between(random, 28, 64)
            return {
                element: { thing: glyph(found[index % found.length]) },
                place: (point) => ({ frame: box(point, size * ROOM) }),
            }
        },
    })
}

module.exports = emoji
