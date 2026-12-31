// A rock band: what each one plays, and the stage on wheels that the drummer brings along. A round of all
// takes two beats.

"use strict"

const { bones, oval } = require("../sprites/outline.js")
const { board } = require("../sprites/things.js")
const { many, signs } = require("../shapes.js")
const { arm } = require("./human/arms.js")

/** @typedef {import("../sprites/outline.js").Corner} Corner */
/** @typedef {import("./things.js").Thing} Thing */

/** @returns {Corner[]} */
const box = (left, top, right, bottom) => [[left, top], [right, top], [right, bottom], [left, bottom]]
const turn = (phase) => 2 * Math.PI * phase
/** 1 on each beat, and 0 between two. */
const onBeat = (phase) => 0.5 + 0.5 * Math.cos(2 * turn(phase))

/** Stands with the legs apart, and goes down a little with each beat. */
function stance(phase, low = 0.3) {
    const down = low * onBeat(phase)
    /** @type {(apart: number) => import("./human/arms.js").Leg} */
    const leg = (apart) => [apart + 38 * down, apart - 34 * down, 84]
    return { far: leg(15), near: leg(-15) }
}

/**
 * A guitar. The far hand is on its neck, and the near one goes over the strings.
 * @param {{ color: string, neck: number, strokes: number, lean: number }} look `neck` is how long that is, and `strokes` how many come in a round
 * @returns {Thing}
 */
const guitar = ({ color, neck, strokes, lean }) => ({
    limbs: () => [
        { name: "neck", color: "#3a2a20", sharp: true }, { name: "head", color: "#22242b", sharp: true },
        { name: "guitar", color }, { name: "plate", color: "#f7f5ef" }, { name: "bridge", color: "#22242b", sharp: true },
    ].map((limb) => ({ ...limb, name: `g-${limb.name}` })),
    use(phase, { near: [x, y] }) {
        // The outline of the body around its middle, and the neck, which goes up ahead
        const at = ([ahead, down]) => /** @type {Corner} */ ([x + 9 + ahead * 0.92 + down * 0.4, y + 25 - ahead * 0.4 + down * 0.92])
        const slide = 7 * Math.sin(turn(phase))
        return {
            far: [60 + slide / 2, 86 - slide], near: [-22, 58 + 17 * Math.sin(strokes * turn(phase))],
            legs: stance(phase), lean: lean * Math.sin(turn(phase)) - 4,
            frame: {
                "g-neck": [[4, -1.8], [neck, -1.4], [neck, 1.4], [4, 1.8]].map(at),
                "g-head": [[neck, -2], [neck + 9, -4.5], [neck + 10, 1], [neck, 2]].map(at),
                "g-guitar": [[-14, -7], [-6, -9], [1, -6], [8, -9.5], [12, -7], [8, -3], [8, 4], [13, 9], [7, 9.5], [0, 7], [-7, 10.5], [-15, 7], [-17, 0]].map(at),
                "g-plate": [[-5, 1], [6, 2], [5, 6], [-4, 7]].map(at), "g-bridge": [[-10, -4], [-7, -4], [-7, 4], [-10, 4]].map(at),
            },
        }
    },
})

const lead = guitar({ color: "#d62f3a", neck: 40, strokes: 4, lean: 7 })
const bass = guitar({ color: "#2f6fb3", neck: 50, strokes: 2, lean: 4 })

/** A microphone at the mouth. The other arm goes up with the beat. @type {Thing} */
const microphone = {
    limbs: () => [{ name: "grip", color: "#22242b", sharp: true }, { name: "ball", color: "#aab2c0" }],
    use(phase, { near, mouth }) {
        const up = onBeat(phase / 2)
        /** @type {import("./human/arms.js").Arm} */
        const holding = [88, 152]
        const [x, y] = arm(near, holding).hand
        /** @type {Corner} */
        const head = [mouth[0] + 4, mouth[1] + 1]
        return {
            far: [50 + 95 * up, 80 + 90 * up], near: holding, legs: stance(phase, 0.4), lean: -5 + 10 * up,
            frame: { grip: [[x, y - 2], head, [head[0] + 1, head[1] + 2.5], [x + 1, y + 2]], ball: oval(head, 3.6, 3.4) },
        }
    },
}

// The stage, in points of the world around the feet of the drummer, who stands a little higher.
const RISER = 24
const STAGE = { left: -240, right: 420, high: 100, wheels: 26, truss: 330 }
const LAMPS = ["#ff5e5b", "#ffc145", "#4aa3df", "#b07cff", "#ff8fd2", "#4c9f70", "#ffc145"]
const AMPS = [STAGE.left + 42, STAGE.right - 42]

/** All of the stage that stays as it is. @returns {Record<string, Corner[]>} */
function still() {
    const { left, right, high, wheels, truss } = STAGE
    const [floor, under] = [RISER, RISER + high]
    const lamp = (index) => left + 40 + index * (right - left - 80) / (LAMPS.length - 1)
    const [middle, wide] = [(left + right) / 2, (right - left) / 2]
    return {
        ...Object.fromEntries([left + 8, right - 8].map((x, index) => [`post${index}`, box(x - 5, -truss, x + 5, floor)])),
        beam: box(left - 2, -truss - 12, right + 2, -truss + 4),
        ...Object.fromEntries(LAMPS.map((_, index) => [`lamp${index}`, oval([lamp(index), -truss + 12], 11, 9)])),
        ...Object.fromEntries(many(4, (index) => [`wheel${index}`, oval([middle + (index - 1.5) * wide * 0.56, under + wheels / 2 - 4], 17, 17)])),
        platform: box(left, floor, right, under), edge: box(left - 5, floor - 3, right + 5, floor + 8), riser: box(-75, 0, 118, RISER),
    }
}

/**
 * Drums, and the stage under all of the band.
 * @param {string} name What stands on the front of the stage
 * @returns {Thing}
 */
function drums(name) {
    const around = still()
    const { left, right, high } = STAGE
    // The letters are a guess, on the wide side, as nothing here can measure them.
    const size = Math.min(50, 560 / (0.72 * Math.max(1, signs(name).length)))
    return {
        limbs: (scale) => [
            ...[0, 1].map((index) => ({ name: `post${index}`, color: "#59607a", sharp: true })), { name: "beam", color: "#59607a", sharp: true },
            ...LAMPS.map((color, index) => ({ name: `lamp${index}`, color })),
            ...many(4, (index) => ({ name: `wheel${index}`, color: "#15161b" })),
            { name: "platform", color: "#2c2440", sharp: true }, { name: "riser", color: "#3b3154", sharp: true }, { name: "edge", color: "#ffc145", sharp: true },
            { name: "name", scale: 1 / scale, thing: board(name, { w: right - left - 40, h: high - 28, radius: 8, ground: "#2c2440", size, ink: "#ff8fd2" }) },
            ...AMPS.flatMap((_, index) => [{ name: `amp${index}`, color: "#1b1d24", sharp: true }, { name: `low${index}`, color: "#4a5060" }, { name: `high${index}`, color: "#4a5060" }]),
            ...[0, 1, 2].map((index) => ({ name: `stand${index}`, color: "#8e99aa", sharp: true })),
            { name: "farStick", color: "#d9b382", sharp: true },
            { name: "tom", color: "#d62f3a", sharp: true }, { name: "bassRim", color: "#d62f3a" }, { name: "bassSkin", color: "#f7f5ef" }, { name: "snare", color: "#c4cad6", sharp: true },
            { name: "hat", color: "#e0a526" }, { name: "crash", color: "#e0a526" }, { name: "nearStick", color: "#d9b382", sharp: true },
        ],
        use(phase, { size: scale, far, near }) {
            const beat = onBeat(phase)
            // The near hand has the snare on the second beat, and the far one the cymbal on the first.
            const [snare, crash] = [onBeat((phase + 0.5) / 2), onBeat(phase / 2)]
            /** @type {{ far: import("./human/arms.js").Arm, near: import("./human/arms.js").Arm }} */
            const arms = { far: [72 - 14 * crash, 128 - 34 * crash], near: [15 - 15 * snare, 112 - 42 * snare] }
            const stick = (shoulder, angles, angle, long) => bones(arm(shoulder, angles).hand, 2, [[long, angle, 1.6]])
            // All that is hit stands as high as the arms can reach.
            const [x, y] = near
            /** A cymbal, which swings when it is hit. @returns {Corner[]} */
            const cymbal = (ahead, down, wide, swing) => [[x + ahead - wide, y + down + swing], [x + ahead, y + down - 2.5], [x + ahead + wide, y + down - swing], [x + ahead, y + down + 1]]
            const small = (points) => points.map(([a, b]) => /** @type {Corner} */ ([a / scale, b / scale]))
            return {
                ...arms,
                frame: {
                    ...Object.fromEntries(Object.entries(around).map(([key, points]) => [key, small(points)])),
                    name: [[(left + right) / 2 / scale, (RISER + high / 2 + 4) / scale]],
                    ...Object.fromEntries(AMPS.flatMap((middle, index) => [
                        [`amp${index}`, small(box(middle - 32, RISER - 122, middle + 32, RISER))],
                        [`low${index}`, small(oval([middle, RISER - 38], 21 + 4 * beat, 21 + 4 * beat))], [`high${index}`, small(oval([middle, RISER - 92], 14 + 2 * beat, 14 + 2 * beat))],
                    ])),
                    stand0: box(x + 12, y + 18, x + 13.5, 0), stand1: box(x + 56, y - 4, x + 57.5, 0), stand2: box(x + 25, y + 36, x + 26.5, 0),
                    snare: box(x + 17, y + 28, x + 37, y + 37), tom: box(x + 42, y + 17, x + 62, y + 30),
                    bassRim: oval([x + 52, -19], 21, 19.5), bassSkin: oval([x + 52, -19], 17 + beat, 16 + beat),
                    hat: cymbal(13, 18, 11, 1.2 * beat), crash: cymbal(57, -4, 16, -4 * crash),
                    farStick: stick(far, arms.far, 150 - 32 * crash, 20), nearStick: stick(near, arms.near, 110 - 45 * snare, 16),
                },
            }
        },
    }
}

module.exports = { lead, bass, microphone, drums, RISER, STAGE }
