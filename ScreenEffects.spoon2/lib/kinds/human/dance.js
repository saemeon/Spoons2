// Dances. A dance is a list of moves, one after the other, and is a gesture itself: whoever can walk
// or wave can also dance. Each move takes some beats, so a dance fits any tempo.

"use strict"

const { choose } = require("../../shapes.js")
const { disco, kick, spin, jump, step, sway, pump, twist } = require("./moves.js")

/** A move and how many beats a round of it takes. @typedef {{ gesture: import("./arms.js").Gesture, beats: number }} Move */

/** @satisfies {Record<string, Move>} */
const MOVES = {
    disco: { gesture: disco, beats: 2 },
    kick: { gesture: kick, beats: 2 },
    spin: { gesture: spin, beats: 2 },
    jump: { gesture: jump, beats: 2 },
    step: { gesture: step, beats: 2 },
    sway: { gesture: sway, beats: 4 },
    pump: { gesture: pump, beats: 1 },
    twist: { gesture: twist, beats: 2 },
}

/** @typedef {keyof typeof MOVES} MoveName */

/**
 * One move after the other.
 * @param {MoveName[]} names
 * @returns {Move}
 */
function dance(names) {
    const beats = names.reduce((sum, name) => sum + MOVES[name].beats, 0)
    return { beats, gesture(phase) {
        let left = phase * beats
        let index = 0
        while (index < names.length - 1 && left >= MOVES[names[index]].beats) left -= MOVES[names[index++]].beats
        const move = MOVES[names[index]]
        return move.gesture(left / move.beats)
    } }
}

/**
 * Some moves for a number of beats, that has to be a multiple of 4. Each is done for 4 beats, and never
 * twice in a row.
 * @param {() => number} random
 * @param {number} beats
 * @returns {MoveName[]}
 */
function anyMoves(random, beats) {
    /** @type {MoveName[]} */
    const names = []
    for (let bar = 0; bar < beats / 4; bar++) {
        const name = choose(random, /** @type {MoveName[]} */ (Object.keys(MOVES)).filter((each) => each !== names.at(-1)))
        names.push(...Array(4 / MOVES[name].beats).fill(name))
    }
    return names
}

module.exports = { MOVES, dance, anyMoves }
