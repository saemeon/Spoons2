// A long cloth with a text, which waves in the wind. Its middle is at 0, 0.

"use strict"

const { many } = require("../shapes.js")

const HEIGHT = 64
const TEXT = 42
const PIECES = 12

/**
 * How long a cloth for a text is. The width of a sign is a guess, on the wide side.
 * @param {number} count How many signs
 */
function lengthFor(count) {
    return 60 + count * TEXT * 0.68
}

function wave(phase, length) {
    const edge = (y) => many(PIECES + 1, (index) => {
        const share = index / PIECES
        // The ends are held.
        const loose = Math.sin(Math.PI * share)
        return [length * (share - 0.5), y + 5 * loose * Math.sin(2 * Math.PI * (2 * share - phase))]
    })
    return {
        cloth: [...edge(-HEIGHT / 2), ...edge(HEIGHT / 2).reverse()],
        text: [[0, 0]],
    }
}

/**
 * @param {number} speed
 * @param {string} text
 * @param {number} length
 * @param {number} size
 * @returns {import("../actors/actor.js").Kind}
 */
function cloth(speed, text, length, size) {
    return {
        limbs: [{ name: "cloth" }, { name: "text", text, textSize: TEXT, width: length, color: "#ffffff" }],
        size,
        reach: Math.max(170, length * size / 2 + 20),
        colors: ["#c0392b", "#1f618d", "#1e8449", "#7d3c98"],
        animations: { wave: { frames: (phase) => wave(phase, length), duration: 1.4 } },
        states: { wave: { animation: "wave", speed, lasts: 60, next: ["wave"] } },
    }
}

module.exports = { cloth, lengthFor }
