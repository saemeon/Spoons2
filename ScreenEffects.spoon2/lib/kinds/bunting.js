// A string with small flags, a letter on each, which swing in the wind. The middle between its ends
// is at 0, 0, and it hangs down from there.

"use strict"

const { many } = require("../shapes.js")
const { box } = require("../drawing/shapes.js")
const { LETTERS } = require("../sprites/things.js")
const { radians } = require("../sprites/outline.js")

/** @typedef {import("../sprites/outline.js").Corner} Corner */

const FLAG = { w: 50, h: 62, letter: 32 }
const SPACING = 54
const SWING = 7         // degrees
const PIECES = 24

/**
 * A flag, with a letter or without.
 * @param {string} letter
 * @param {string} ground
 * @param {string} ink
 * @returns {import("../drawing/objects.js").Thing}
 */
function flag(letter, ground, ink) {
    const { w, h, letter: size } = FLAG
    const text = { text: letter, frame: box(0, 0, w, 0.66 * h), size, color: ink, font: LETTERS }
    return { w, h, layers: [{ outline: [[0, 0], [w, 0], [w / 2, h]], fill: ground }, ...letter ? [text] : []] }
}

/**
 * How long the string is for some signs. It has a flag without a letter at each end.
 * @param {number} count
 */
function lengthFor(count) {
    return (count + 2) * SPACING + 20
}

/**
 * @param {number} speed
 * @param {string[]} letters From the left. A space is a flag without a letter.
 * @param {1 | -1} facing Where it goes, so that it reads from the left
 * @param {import("./palettes.js").Palette} palette
 * @returns {import("../actors/actor.js").Kind}
 */
function bunting(speed, letters, facing, { grounds, ink, trim }) {
    const length = lengthFor(letters.length)
    const sag = Math.min(46, 0.07 * length)
    const all = ["", ...letters.map((letter) => letter.trim()), ""]
    /** How far down the string is at a place */
    const depth = (x) => sag * (1 - (2 * x / length) ** 2)

    /** @returns {import("../sprites/animation.js").Frame} */
    function swing(phase) {
        const line = many(PIECES + 1, (index) => {
            const x = length * (index / PIECES - 0.5)
            return /** @type {Corner} */ ([x, depth(x)])
        })
        const flags = all.flatMap((_, index) => {
            const x = facing * (index - (all.length - 1) / 2) * SPACING
            // The wind goes along the string.
            const angle = SWING * Math.sin(2 * Math.PI * (phase + x / 400))
            const [cos, sin] = [Math.cos(radians(angle)), Math.sin(radians(angle))]
            const at = ([along, down]) => [x + along * cos - down * sin, depth(x) + along * sin + down * cos]
            return [[`flag${index}`, [[...at([0, FLAG.h / 2]), angle]]]]
        })
        return { string: [...line.map(([x, y]) => [x, y - 1.5]), ...line.map(([x, y]) => [x, y + 1.5]).reverse()], ...Object.fromEntries(flags) }
    }

    return {
        limbs: [
            ...all.map((letter, index) => ({ name: `flag${index}`, thing: flag(letter, letter ? grounds[index % grounds.length] : trim, ink) })),
            { name: "string", color: "#6b5a48", sharp: true },
        ],
        size: 1,
        reach: Math.max(170, length / 2 + 20),
        colors: grounds,
        animations: { swing: { frames: swing, duration: 1.9 } },
        states: { swing: { animation: "swing", speed, lasts: 60, next: ["swing"] } },
    }
}

module.exports = { bunting, lengthFor }
