// The signs of a text come down, such as emoji.

"use strict"

const { between, box } = require("../shapes.js")
const { falling } = require("../falling.js")

/**
 * The signs of a text without the spaces. An emoji of several characters is one sign.
 * @param {string} text
 */
function signs(text) {
    const pieces = new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text)
    return [...pieces].map(({ segment }) => segment).filter((sign) => sign.trim())
}

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {string} text
 */
function emoji(size, random, text) {
    const found = signs(text)
    if (!found.length) return []
    return falling(size, random, {
        count: 70, seconds: 4.5, screens: 1.6, drift: 0.06,
        make(index) {
            const textSize = between(random, 28, 64)
            return {
                element: { type: "text", text: found[index % found.length], textSize, textAlignment: "center" },
                place: (point) => ({ frame: box(point, textSize * 1.6) }),
            }
        },
    })
}

module.exports = emoji
