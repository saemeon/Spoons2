// Small animals seen from above, with their heads to the right. Each has its middle at 0, 0.

"use strict"

const { bones, oval } = require("../sprites/outline.js")

/** @typedef {import("../sprites/outline.js").Corner} Corner */

const wave = (phase) => Math.sin(2 * Math.PI * phase)

/**
 * A leg from the body to the side: along two bones, and back. `out` is the angle from the head, so 90 is straight
 * to the side.
 * @param {Corner} from
 * @param {number} out
 * @param {1 | -1} side
 * @param {[number, number]} long
 * @param {number} width
 * @param {number} bend How many degrees the lower part turns back to the head
 * @returns {Corner[]}
 */
function leg([x, y], out, side, [upper, lower], width, bend) {
    // Bones hang down at 0 and point ahead at 90.
    const angle = (from) => side > 0 ? 90 - from : 90 + from
    return bones([x, y * side], width, [[upper, angle(out), width * 0.8], [lower, angle(out + bend), width * 0.35]])
}

/**
 * All legs of one, that go in two sets in turn. @param {{ at: Corner, out: number, long: [number, number], bend: number }[]} legs Those of one side
 * @param {number} phase
 * @param {number} swing In degrees
 * @param {number} width
 */
function legsOf(legs, phase, swing, width) {
    return Object.fromEntries(legs.flatMap(({ at, out, long, bend }, index) => /** @type {const} */ ([1, -1]).map((side) => {
        const isFirst = (index % 2 === 0) === (side > 0)
        return [`leg${index}${side > 0 ? "R" : "L"}`, leg(at, out + swing * wave(phase + (isFirst ? 0 : 0.5)), side, long, width, bend)]
    })))
}
const legLimbs = (count, color) => Array.from({ length: count }, (_, index) => ["R", "L"].map((side) => ({ name: `leg${index}${side}`, color }))).flat()

/** @type {{ at: Corner, out: number, long: [number, number], bend: number }[]} */
const SPIDER = [
    { at: [13, 5], out: 34, long: [30, 34], bend: -22 }, { at: [9, 7], out: 68, long: [27, 30], bend: -8 },
    { at: [4, 7], out: 106, long: [27, 30], bend: 12 }, { at: [0, 5], out: 140, long: [32, 38], bend: 20 },
]

const spiderAt = (phase, swing, width = 1) => ({
    ...legsOf(SPIDER, phase, swing, 5),
    belly: [...oval([-20, 0], 21 * width, 17 * width)], mark: [[-32, 0], [-24, -5], [-19, 0], [-24, 5]], otherMark: [[-19, 0], [-12, -5], [-7, 0], [-12, 5]],
    chest: oval([7, 0], 12, 10), jaws: [[16, -5], [23, -3], [21, 0], [23, 3], [16, 5]],
    ...Object.fromEntries([[13, -4.5], [13, 4.5]].flatMap((place, index) => [[`eye${index}`, oval(place, 3.2, 3.2)], [`pupil${index}`, oval([place[0] + 1.2, place[1]], 1.5, 1.5)]])),
})

/** A spider. `walk`, and `sit`, in which only its belly moves. @type {import("../sprites/sprite.js").Look} */
const spider = {
    limbs: [
        ...legLimbs(4, "#2a2230"), { name: "belly" }, { name: "mark", color: "#d8483e" }, { name: "otherMark", color: "#d8483e" }, { name: "jaws", color: "#1d1722" }, { name: "chest", shade: 1.25 },
        { name: "eye0", color: "#ffffff" }, { name: "pupil0", color: "#15121a" }, { name: "eye1", color: "#ffffff" }, { name: "pupil1", color: "#15121a" },
    ],
    size: 1.15, colors: ["#3a3044"], heads: true,
    animations: {
        walk: { frames: (phase) => spiderAt(phase, 17), duration: 0.24, keepsPhase: true },
        sit: { frames: (phase) => spiderAt(0, 0, 1 + 0.05 * wave(phase)), duration: 1.6 },
    },
}

const ANT = /** @type {typeof SPIDER} */ ([
    { at: [4, 1.5], out: 52, long: [7, 8], bend: -16 }, { at: [1, 2], out: 92, long: [7, 8], bend: 4 }, { at: [-2, 1.5], out: 128, long: [8, 10], bend: 14 },
])

/**
 * An ant. One that carries something has it before its head.
 * @param {string} [load] The colour of what it carries
 * @returns {import("../sprites/sprite.js").Look}
 */
const antOf = (load) => ({
    limbs: [...legLimbs(3, "#2b1a14"), { name: "back" }, { name: "middle" }, { name: "head" }, { name: "feelers", color: "#2b1a14", sharp: true }, ...load ? [{ name: "load", color: load }] : []],
    size: [1.15, 1.4], colors: ["#3d2318", "#4a2a1b", "#33201a"], heads: true,
    animations: { walk: { duration: 0.22, keepsPhase: true, frames: (phase) => ({
        ...legsOf(ANT, phase, 20, 1.8), back: [[-4, 0], [-8, -4.2], [-14, -3.6], [-17, 0], [-14, 3.6], [-8, 4.2]], middle: oval([0, 0], 5, 2.6), head: oval([8.5, 0], 4, 3.6),
        feelers: [[11, -1.5], [15 + wave(phase), -6], [17, -5], [11.6, 0], [17, 5], [15 - wave(phase), 6], [11, 1.5]],
        ...load ? { load: [[12, -9], [22, -12], [29, -2], [24, 9], [15, 8], [12, 1]] } : {},
    }) } },
})

const BEETLE = /** @type {typeof SPIDER} */ ([
    { at: [9, 9], out: 55, long: [8, 7], bend: -10 }, { at: [0, 12], out: 92, long: [8, 7], bend: 6 }, { at: [-8, 10], out: 128, long: [8, 8], bend: 10 },
])
const SPOTS = [[3, 0, 4.5], [6, 9, 3.2], [-4, 9, 3.4], [-12, 5, 2.8]]

/** A ladybird. */
const ladybird = /** @type {import("../sprites/sprite.js").Look} */ ({
    limbs: [
        ...legLimbs(3, "#17131a"), { name: "head", color: "#17131a" }, { name: "cheekR", color: "#f7f2e8" }, { name: "cheekL", color: "#f7f2e8" }, { name: "shell" }, { name: "seam", color: "#17131a", sharp: true },
        ...["R", "L"].flatMap((side) => SPOTS.map((_, index) => ({ name: `spot${index}${side}`, color: "#17131a" }))), { name: "shine", color: "#ff9d86" },
    ],
    size: [1.3, 1.6], colors: ["#d8322a", "#e0492b", "#e58a1f"], heads: true,
    animations: { walk: { duration: 0.3, keepsPhase: true, frames: (phase) => ({
        ...legsOf(BEETLE, phase, 16, 2.6), head: oval([15, 0], 7, 8), cheekR: oval([17, 5], 2.2, 2.2), cheekL: oval([17, -5], 2.2, 2.2),
        shell: [[13, 0], [11, -9], [2, -15], [-10, -13], [-18, -5], [-18, 5], [-10, 13], [2, 15], [11, 9]], seam: [[13, -0.6], [-19, -0.6], [-19, 0.6], [13, 0.6]],
        ...Object.fromEntries(SPOTS.flatMap(([x, y, size], index) => [[`spot${index}R`, oval([x, y], size, size)], [`spot${index}L`, oval([x, -y], size, size)]])),
        shine: [[6, -10], [0, -12.5], [-5, -11.5], [0, -10.5]],
    }) } },
})

const TERMITE = ANT.map(({ at: [x, y], ...one }) => ({ ...one, at: /** @type {Corner} */ ([x + 2, y + 1]) }))
/** @returns {import("../sprites/animation.js").Frame} */
const termiteAt = (phase, bite, swing) => ({
    ...legsOf(TERMITE, phase, swing, 2.2),
    back: [[-2, 0], [-6, -6], [-16, -7], [-25, -4], [-28, 0], [-25, 4], [-16, 7], [-6, 6]], ring0: [[-9, -6.6], [-11, -6.8], [-11, 6.8], [-9, 6.6]], ring1: [[-16, -7], [-18, -6.6], [-18, 6.6], [-16, 7]],
    middle: oval([2, 0], 5.5, 4), head: oval([11, 0], 6.5, 6),
    jawR: bones([16, 3], 3, [[6, 90 - 30 * bite, 2.4], [5, 110 + 20 * bite, 0.8]]), jawL: bones([16, -3], 3, [[6, 90 + 30 * bite, 2.4], [5, 70 - 20 * bite, 0.8]]),
})

/** A termite. `walk`, and `eat` with its jaws. @type {import("../sprites/sprite.js").Look} */
const termite = {
    limbs: [...legLimbs(3, "#8a5a2c"), { name: "back" }, { name: "ring0", shade: 0.8, sharp: true }, { name: "ring1", shade: 0.8, sharp: true }, { name: "middle", shade: 0.9 }, { name: "jawR", color: "#5d2f14" }, { name: "jawL", color: "#5d2f14" }, { name: "head", color: "#b8692e" }],
    size: [1.35, 1.6], colors: ["#edd2a0", "#e6c58d"], heads: true,
    animations: { walk: { frames: (phase) => termiteAt(phase, 0.3, 18), duration: 0.26, keepsPhase: true }, eat: { frames: (phase) => termiteAt(phase, 0.5 + 0.5 * wave(2 * phase), 6), duration: 0.45, keepsPhase: true } },
}

module.exports = { spider, antOf, ladybird, termite }
