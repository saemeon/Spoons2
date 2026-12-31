// A human who walks: a body (see bodies.js), with a gesture (see arms.js) or a thing that they use
// (see ../things.js).

"use strict"

const { bones } = require("../../sprites/outline.js")
const { choose } = require("../../shapes.js")
const { BODIES, HAIR, HEAD, EYE, TORSO } = require("./bodies.js")
const { arm, walk, wave } = require("./arms.js")

/** @typedef {import("../../sprites/outline.js").Corner} Corner */

const SKIN = ["#f2c9a1", "#d9a066", "#a86b3c", "#6f4527"]
const TROUSERS = ["#3b4660", "#5b4a3f", "#4a4a4a"]

// Seconds for a double step at the size 1. Someone small makes more steps.
const DOUBLE_STEP = [0.51, 0.56]

function leg(phase, hip, length) {
    const swing = Math.cos(2 * Math.PI * phase)
    const fold = Math.max(0, -Math.sin(2 * Math.PI * phase))
    const upper = 27 * swing + 14 * fold
    const lower = upper - 48 * fold
    return bones(hip, 11, [[20 * length, upper, 8], [19 * length, lower, 5.5], [8, lower + 72, 4]])
}

/**
 * The frame at a phase.
 * @param {import("./bodies.js").Body} body
 * @param {keyof typeof HAIR} hair
 * @param {import("../things.js").Thing["use"]} use
 * @param {number} phase
 * @returns {import("../../sprites/animation.js").Frame}
 */
function frame(body, hair, use, phase) {
    // The body is highest when the legs pass each other, twice in a double step.
    const lift = 1.5 * Math.cos(4 * Math.PI * phase)
    // Shorter legs bring all above them down.
    const down = 39 * (1 - body.legs)
    /** @returns {Corner} */
    const up = ([x, y]) => [x, y + lift + down]
    // The head grows from the neck.
    /** @returns {Corner} */
    const onNeck = ([x, y]) => up([x * body.head, -80 + (y + 80) * body.head])

    const [far, near] = [up([3, -70]), up([-1, -70])]
    const using = use(phase, { size: body.size, far, near, mouth: onNeck([10, -85]) })
    const sway = 2 * Math.sin(4 * Math.PI * phase)
    /** @type {Corner[]} */
    const skirt = [[-8, -60], [-15 + sway, -25], [0, -23], [15 + sway, -25], [8, -60]]
    return {
        farArm: arm(far, using.far).outline,
        farLeg: leg(phase + 0.5, up([1, -42]), body.legs),
        nearLeg: leg(phase, up([-1, -42]), body.legs),
        skirt: skirt.map(up),
        torso: TORSO.map(up),
        head: HEAD.map(onNeck),
        eye: EYE.map(onNeck),
        hair: HAIR[hair].map(onNeck),
        ...using.frame,
        nearArm: arm(near, using.near, 6.5).outline,
    }
}

/**
 * Someone who walks, and uses a thing or, with `waves`, waves from time to time.
 * @param {() => number} random
 * @param {{ body: keyof typeof BODIES, uses?: import("../things.js").Thing, waves?: boolean, speed: import("../../shapes.js").Range }} options
 * @returns {import("../../actors/actor.js").Kind & { size: number }}
 */
function human(random, { body: name, uses, waves = false, speed }) {
    const body = BODIES[name]
    const hair = choose(random, body.hair)
    const skin = choose(random, SKIN)
    const inDress = choose(random, body.clothes) === "dress"
    const trousers = choose(random, TROUSERS)
    const legs = inDress ? skin : trousers

    /** @type {import("../../shapes.js").Range} */
    const duration = [DOUBLE_STEP[0] * body.size, DOUBLE_STEP[1] * body.size]
    const animated = (use) => ({ frames: (phase) => frame(body, hair, use, phase), duration, keepsPhase: true })
    const gesture = (/** @type {import("./arms.js").Gesture} */ arms) => animated((phase) => ({ ...arms(phase), frame: {} }))
    return {
        limbs: [
            { name: "farArm", shade: 0.7 },
            { name: "farLeg", color: legs, shade: 0.75 }, { name: "nearLeg", color: legs },
            ...inDress ? [{ name: "skirt" }] : [],
            { name: "torso" },
            { name: "head", color: skin },
            { name: "eye", color: "#1a1a1a" },
            { name: "hair", color: choose(random, body.hairColors) },
            ...uses?.limbs(body.size) ?? [],
            { name: "nearArm", shade: 0.85 },
        ],
        size: body.size,
        colors: ["#e4572e", "#2e86ab", "#f3a712", "#4c9f70", "#a23b72", "#5b5f97"],
        animations: { walk: uses ? animated(uses.use) : gesture(walk), ...waves ? { wave: gesture(wave) } : {} },
        states: waves
            ? {
                walk: { animation: "walk", speed, lasts: [0.5, 3], next: ["wave"] },
                wave: { animation: "wave", speed, lasts: [1.5, 3], next: ["walk"] },
            }
            : { walk: { animation: "walk", speed, lasts: 60, next: ["walk"] } },
    }
}

module.exports = { human, BODIES }
