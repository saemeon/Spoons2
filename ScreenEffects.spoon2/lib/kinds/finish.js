// The finishing line of a race with its post, and the confetti for the winner.

"use strict"

const { many } = require("../shapes.js")
const { board, glyph, glyphScale } = require("../sprites/things.js")

/** @typedef {import("../sprites/outline.js").Corner} Corner */

/** @returns {Corner[]} */
const box = (left, top, right, bottom) => [[left, top], [right, top], [right, bottom], [left, bottom]]

const INK = "#1c1a22"
const WHITE = "#f7f5ef"
// How deep the lanes go into the picture, and the board of the number
const DEEP = 84
const BOARD = { x: 0, y: -330, w: 108, h: 96 }
const TOP = BOARD.y - BOARD.h / 2
// What is not shown is far up.
const AWAY = [0, -4000]

/** A strip of two rows of squares, black ones on white. @returns {Record<string, Corner[]>} */
function squares(name, left, top, side, count, isUpright) {
    return Object.fromEntries(many(count, (index) => {
        const [x, y] = isUpright ? [left + (index % 2) * side, top + index * side] : [left + index * side, top + (index % 2) * side]
        return [`${name}${index}`, box(x, y, x + side, y + side)]
    }))
}

const LINE = squares("line", -12, -DEEP, 12, 7, true)
const STRIP = squares("strip", -54, TOP - 24, 12, 9, false)

/**
 * @param {number} count How many run
 * @returns {import("../sprites/sprite.js").Look & { height: number }}
 */
function finishOf(count) {
    const numbers = many(count, (index) => index + 1)
    const still = {
        ground: box(-12, -DEEP, 12, 0), ...LINE, pole: box(-4, TOP, 4, -DEEP + 4),
        frame: box(-BOARD.w / 2 - 5, TOP - 5, BOARD.w / 2 + 5, TOP + BOARD.h + 5), stripGround: box(-54, TOP - 24, 54, TOP),
        ...STRIP, plate: box(-BOARD.w / 2, TOP, BOARD.w / 2, TOP + BOARD.h),
        // Not drawn: where the cup stands
        hand: [[0, TOP - 40]],
    }
    const showing = (shown) => ({ frames: [{ ...still, flag: [shown ? AWAY : [BOARD.x, BOARD.y]], ...Object.fromEntries(numbers.map((number) => [`number${number}`, [number === shown ? [BOARD.x, BOARD.y] : AWAY]])) }], duration: 1 })
    return {
        height: -TOP + 170,
        limbs: [
            { name: "ground", color: WHITE, sharp: true }, ...Object.keys(LINE).map((name) => ({ name, color: INK, sharp: true })),
            { name: "pole", color: "#d62f3a", sharp: true }, { name: "frame", color: "#d62f3a", sharp: true },
            { name: "stripGround", color: WHITE, sharp: true }, ...Object.keys(STRIP).map((name) => ({ name, color: INK, sharp: true })),
            { name: "plate", color: WHITE, sharp: true }, { name: "flag", thing: glyph("🏁"), scale: glyphScale(60) },
            ...numbers.map((number) => ({ name: `number${number}`, thing: board(`${number}`, { w: 100, h: 92, radius: 4, ground: WHITE, size: 76, ink: INK }) })),
        ],
        size: 1, colors: [WHITE],
        animations: { waits: showing(0), ...Object.fromEntries(numbers.map((number) => [`won${number}`, showing(number)])) },
    }
}

const COLORS = ["#ff5e5b", "#ffc145", "#4c9f70", "#4aa3df", "#b07cff", "#ff8fd2"]

/** Pieces of paper that fly up from the board and fall. @type {import("../sprites/sprite.js").Look} */
const confetti = (() => {
    const pieces = many(26, (index) => ({
        // Shares of the golden ratio look random, and are always the same.
        way: 440 * (index * 0.618 % 1 - 0.5), high: 90 + 150 * (index * 0.414 % 1), turns: 1.5 + 2 * (index * 0.732 % 1), begins: index * 0.236 % 1, side: 5 + 3 * (index * 0.551 % 1),
    }))
    return {
        limbs: pieces.map((_, index) => ({ name: `piece${index}`, color: COLORS[index % COLORS.length], sharp: true })),
        size: 1, colors: COLORS,
        animations: { burst: { duration: 2.2, frames: (phase) => Object.fromEntries(pieces.map(({ way, high, turns, begins, side }, index) => {
            const x = way * (1 - (1 - phase) ** 2)
            const y = TOP - 4 * high * phase * (1 - phase) + 420 * phase ** 2
            // It turns over, and is gone at the end.
            const [wide, tall] = [side * (1 - phase ** 6), side * Math.cos(2 * Math.PI * (begins + turns * phase)) * (1 - phase ** 6)]
            return [`piece${index}`, [[x - wide, y - tall], [x + wide, y - tall * 0.6], [x + wide, y + tall], [x - wide, y + tall * 0.6]]]
        })) } },
    }
})()

module.exports = { finishOf, confetti }
