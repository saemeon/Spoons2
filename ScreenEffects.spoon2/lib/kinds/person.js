// A person who walks and holds a pole up with both hands. On the pole is a sign with a letter, or
// one end of a cloth. The feet are at y = 0.

"use strict"

const { bones } = require("../sprites/outline.js")

// Where the middle of a sign is, seen from the feet.
const SIGN = { x: 15, y: -154, w: 62, h: 58 }

const TORSO = [[-7, -41], [-9, -58], [-8, -73], [0, -78], [8, -73], [9, -58], [7, -41], [0, -39]]
const HEAD = [[2, -98], [8, -96], [11, -89], [8, -82], [2, -80], [-4, -82], [-7, -89], [-4, -96]]
const HAIR = [[-8, -88], [-8, -96], [0, -102], [9, -99], [11, -93], [4, -95], [-2, -92], [-4, -84]]
const EYE = [[7, -92], [8.5, -90], [7, -88], [5.5, -90]]

function leg(phase, hip) {
    const swing = Math.cos(2 * Math.PI * phase)
    const fold = Math.max(0, -Math.sin(2 * Math.PI * phase))
    const upper = 27 * swing + 14 * fold
    const lower = upper - 48 * fold
    return bones(hip, 11, [[20, upper, 8], [19, lower, 5.5], [8, lower + 72, 4]])
}

/** @param {number} top How high the pole goes */
function walk(phase, top) {
    // The body is highest when the legs pass each other, twice in a round.
    const lift = -1.5 * Math.cos(4 * Math.PI * phase + Math.PI)
    const up = ([x, y]) => [x, y + lift]
    const { x, y, w, h } = SIGN
    return {
        farLeg: leg(phase + 0.5, up([1, -42])),
        nearLeg: leg(phase, up([-1, -42])),
        farArm: bones(up([3, -70]), 6, [[13, 118, 5], [19, 168, 4]]),
        torso: TORSO.map(up),
        head: HEAD.map(up),
        hair: HAIR.map(up),
        eye: EYE.map(up),
        pole: [[x - 1.5, -80], [x + 1.5, -80], [x + 1.5, top], [x - 1.5, top]].map(up),
        board: [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]].map(up),
        letter: [up([x, y])],
        nearArm: bones(up([-1, -70]), 6.5, [[15, 112, 5.5], [15, 172, 4]]),
    }
}

/**
 * Someone who walks at a speed, with a letter on a sign or, without one, with a long pole.
 * @param {number} speed
 * @param {string} [letter]
 * @returns {import("../actors/actor.js").Kind}
 */
function person(speed, letter) {
    const sign = letter === undefined ? [] : [
        { name: "board", color: "#fffaf0", sharp: true },
        { name: "letter", text: letter, textSize: 44, width: SIGN.w, color: ["#c0392b", "#1f618d", "#1e8449", "#7d3c98", "#b9770e"] },
    ]
    const top = letter === undefined ? SIGN.y - 40 : SIGN.y
    return {
        limbs: [
            { name: "farArm", shade: 0.7 },
            { name: "farLeg", color: "#2c3444" }, { name: "nearLeg", color: "#3b4660" },
            { name: "torso" },
            { name: "head", color: ["#f2c9a1", "#d9a066", "#a86b3c", "#6f4527"] },
            { name: "hair", color: ["#2a1c14", "#5a3a22", "#b5813f", "#8c8c8c", "#a8431f"] },
            { name: "eye", color: "#1a1a1a" },
            { name: "pole", color: "#8a6238", sharp: true },
            ...sign,
            { name: "nearArm", shade: 0.85 },
        ],
        size: 1.35,
        colors: ["#e4572e", "#2e86ab", "#f3a712", "#4c9f70", "#a23b72", "#5b5f97"],
        animations: { walk: { frames: (phase) => walk(phase, top), duration: [0.68, 0.76] } },
        states: { walk: { animation: "walk", speed, lasts: 60, next: ["walk"] } },
    }
}

module.exports = { person, SIGN }
