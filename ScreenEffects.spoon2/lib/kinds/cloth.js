// A long cloth with a text, which waves in the wind. Its middle is at 0, 0. It has a border, and a
// fringe along its lower edge or, when it flies behind a plane, two tails.

"use strict"

const { many } = require("../shapes.js")
const { words } = require("../sprites/things.js")

/** @typedef {import("../sprites/outline.js").Corner} Corner */

const HEIGHT = 64
const TEXT = 42
const PIECES = 24
const BORDER = { from: 4, width: 3 }
const TOOTH = { w: 16, h: 11 }
const TAIL = { long: 40, notch: 10 }

/**
 * How long a cloth for a text is. The width of a sign is a guess, on the wide side.
 * @param {number} count How many signs
 */
function lengthFor(count) {
    return 60 + count * TEXT * 0.68
}

/**
 * The limbs at a phase.
 * @param {number} phase
 * @param {number} length
 * @param {boolean} isFlying
 */
function wave(phase, length, isFlying) {
    /** The point of the cloth at a share of its length and a height. @returns {Corner} */
    const at = (share, y) => {
        // The ends are held. Behind a plane, only the front one is.
        const loose = isFlying ? 1 - share : Math.sin(Math.PI * share)
        return [length * (share - 0.5), y + 5 * loose * Math.sin(2 * Math.PI * (2 * share - phase))]
    }
    const line = (y) => many(PIECES + 1, (index) => at(index / PIECES, y))
    const strip = (from, to) => [...line(from), ...line(to).reverse()]
    const half = HEIGHT / 2
    const teeth = Math.round(length / TOOTH.w)
    const zigzag = many(2 * teeth + 1, (index) => at(1 - index / (2 * teeth), half + (index % 2 ? TOOTH.h : 0)))
    const [, back] = at(0, 0)
    /** @type {Corner[]} */
    const tails = isFlying ? [[-length / 2 - TAIL.long, back + half], [-length / 2 - TAIL.notch, back], [-length / 2 - TAIL.long, back - half]] : []
    return {
        fringe: [...line(half - 2), ...zigzag],
        cloth: [...strip(-half, half), ...tails],
        upperBorder: strip(-half + BORDER.from, -half + BORDER.from + BORDER.width),
        lowerBorder: strip(half - BORDER.from - BORDER.width, half - BORDER.from),
        // Room for the letters that go below the line
        text: [[0, -3]],
    }
}

/**
 * @param {number} speed
 * @param {string} text
 * @param {number} length
 * @param {number} size
 * @param {import("./palettes.js").Palette} palette
 * @param {boolean} [isFlying] Whether it is behind a plane
 * @returns {import("../actors/actor.js").Kind}
 */
function cloth(speed, text, length, size, { grounds, ink, trim }, isFlying = false) {
    return {
        limbs: [
            ...isFlying ? [] : [{ name: "fringe", color: trim, sharp: true }],
            { name: "cloth", sharp: true },
            { name: "upperBorder", color: trim, sharp: true }, { name: "lowerBorder", color: trim, sharp: true },
            { name: "text", thing: words(text, { size: TEXT, w: length, color: ink }) },
        ],
        size,
        reach: Math.max(170, (length / 2 + TAIL.long) * size + 20),
        colors: grounds,
        animations: { wave: { frames: (phase) => wave(phase, length, isFlying), duration: 1.4 } },
        states: { wave: { animation: "wave", speed, lasts: 60, next: ["wave"] } },
    }
}

module.exports = { cloth, lengthFor }
