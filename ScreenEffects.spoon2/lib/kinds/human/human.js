// A human who walks: a body (see bodies.js), with a gesture (see arms.js) or a thing that they use
// (see ../things.js).

"use strict"

const { bones, radians } = require("../../sprites/outline.js")
const { choose } = require("../../shapes.js")
const { BODIES, STYLES, HAIR, TALL, SHAPES } = require("./bodies.js")
const { arm, walk, wave } = require("./arms.js")

/** @typedef {import("../../sprites/outline.js").Corner} Corner */

const SKIN = ["#f2c9a1", "#d9a066", "#a86b3c", "#6f4527"]
const TROUSERS = ["#3b4660", "#5b4a3f", "#4a4a4a"]

// Seconds for a double step at the size 1. Someone small makes more steps.
const DOUBLE_STEP = [0.51, 0.56]

// The knees of one who crouches, at 1: the angles of the upper and the lower leg.
const CROUCH = [68, -52]

/** How far down one is who crouches, for legs of the length 1. */
function lowered(crouch) {
    const [upper, lower] = CROUCH.map((angle) => Math.cos(radians(angle * crouch)))
    return 20 * (1 - upper) + 19 * (1 - lower)
}

function leg(phase, hip, length, crouch) {
    const swing = Math.cos(2 * Math.PI * phase)
    const fold = Math.max(0, -Math.sin(2 * Math.PI * phase))
    const walking = 27 * swing + 14 * fold
    const upper = walking + CROUCH[0] * crouch
    const lower = walking - 48 * fold + CROUCH[1] * crouch
    // The foot stays flat when the knee bends.
    if (crouch) return bones(hip, 11, [[20 * length, upper, 8], [19 * length, lower, 5.5], [8, 84, 4]])
    return bones(hip, 11, [[20 * length, upper, 8], [19 * length, lower, 5.5], [8, lower + 72, 4]])
}

/**
 * A frame for legs that a gesture places: the body leans from the hip, turns around, and goes down as
 * far as the lower foot is from the ground.
 * @param {import("../../sprites/animation.js").Frame} all
 * @param {import("./bodies.js").Body} body
 * @param {Corner} hip
 * @param {import("./arms.js").Posture} posture
 * @returns {import("../../sprites/animation.js").Frame}
 */
function placed(all, body, hip, { legs, lift = 0, lean = 0, turn = 1 }) {
    const leg = ([upper, lower, foot], dx) => bones([hip[0] + dx, hip[1]], 11, [[20 * body.legs, upper, 8], [19 * body.legs, lower, body.cuff ?? 5.5], [8, foot, 4]])
    const own = { farLeg: leg(legs.far, 1), nearLeg: leg(legs.near, -1) }
    const down = -lift - Math.max(...[...own.farLeg, ...own.nearLeg].map(([, y]) => y))
    const [cos, sin] = [Math.cos(radians(lean)), Math.sin(radians(lean))]
    const leaning = ([x, y]) => [hip[0] + (x - hip[0]) * cos - (y - hip[1]) * sin, hip[1] + (x - hip[0]) * sin + (y - hip[1]) * cos]
    return Object.fromEntries(Object.entries(all).map(([name, points]) => [name, (own[name] ?? points.map(leaning)).map(([x, y]) => [x * turn, y + down])]))
}

/**
 * The frame at a phase.
 * @param {import("./bodies.js").Body} body
 * @param {keyof typeof HAIR} hair
 * @param {import("../things.js").Thing["use"]} use
 * @param {number} phase
 * @param {{ stands?: boolean, posture?: import("./arms.js").Posture | null, wobble?: number }} [pose] `posture` is there without a thing to use
 * @returns {import("../../sprites/animation.js").Frame}
 */
function frame(body, hair, use, phase, { stands = false, posture = null, wobble = 0 } = {}) {
    const crouch = posture?.crouch ?? 0
    const shapes = { ...SHAPES, ...body.shapes }
    // The body is highest when the legs pass each other, twice in a double step.
    const lift = stands ? 0 : 1.5 * Math.cos(4 * Math.PI * phase)
    // Shorter legs bring all above them down.
    const down = 39 * (1 - body.legs) + lowered(crouch) * body.legs
    /** @type {(corner: Corner) => Corner} */
    const up = ([x, y]) => [x, y + lift + down]
    // The head grows from the neck.
    /** @type {(corner: Corner) => Corner} */
    const onNeck = ([x, y]) => up([x * body.head, -80 + (y + 80) * body.head])

    const { shoulders = 0, details = {} } = body
    const [far, near] = [up([3 + shoulders, -70]), up([-1 + shoulders, -70])]
    const using = use(phase, { size: body.size, far, near, mouth: onNeck(shapes.mouth), ear: onNeck(shapes.ear) })
    const sway = stands ? 0 : 2 * Math.sin(4 * Math.PI * phase)
    /** @type {Corner[]} */
    const skirt = [[-8, -60], [-15 + sway, -25], [0, -23], [15 + sway, -25], [8, -60]]
    const { outline: nearArm, hand } = arm(near, using.near, 6.5)
    /** @type {import("../../sprites/animation.js").Frame} */
    let all = {
        farArm: arm(far, using.far).outline,
        // A phase of 0.22 is where a leg is nearly straight down, and stands on the ground.
        farLeg: leg(stands ? 0.23 : phase + 0.5, up([stands ? 4 : 1, -42]), body.legs, crouch),
        nearLeg: leg(stands ? 0.25 : phase, up([stands ? -3 : -1, -42]), body.legs, crouch),
        skirt: skirt.map(up),
        torso: shapes.torso.map(up),
        head: shapes.head.map(onNeck),
        eye: shapes.eye.map(onNeck),
        hair: HAIR[hair].map(onNeck),
        helmet: shapes.helmet.map(onNeck),
        visor: shapes.visor.map(onNeck),
        ...Object.fromEntries(Object.entries(details).map(([name, { on, outline }]) => [name, outline.map((corner) => on === "head" ? onNeck(corner) : up(corner))])),
        ...using.frame,
        nearArm,
        // Not drawn: where a thing is that they hold (see ../../actors/prop.js)
        hand: [hand],
    }
    // Who uses a thing can move with it too.
    const moving = posture ?? using
    if (moving.legs) all = placed(all, body, up([0, -42]), /** @type {import("./arms.js").Posture} */ (moving))
    if (!wobble) return all
    // From one foot to the other, once in a double step
    const lean = radians(wobble * Math.sin(2 * Math.PI * phase))
    const [cos, sin] = [Math.cos(lean), Math.sin(lean)]
    return Object.fromEntries(Object.entries(all).map(([name, points]) => [name, points.map(([x, y]) => [x * cos - y * sin, x * sin + y * cos])]))
}

/**
 * What someone does, one of them after the other: what of the actor changes (see `Doing` in
 * ../../actors/actor.js), and what can be seen. That is a gesture, or how they use the thing they
 * have. It takes a double step, or `seconds`.
 * @typedef {Omit<import("../../actors/actor.js").Doing, "animation"> & { gesture?: import("./arms.js").Gesture, uses?: import("../things.js").Thing, stands?: boolean, seconds?: number }} Does
 *
 * All that they have is seen in everything they do, so `has` is the thing, and `does` can use it in
 * several ways. One of the police has a uniform.
 * @param {() => number} random
 * @param {{ body: keyof typeof BODIES, has?: import("../things.js").Thing, inUniform?: boolean, does: Record<string, Does> }} options
 * @returns {import("../../actors/actor.js").Kind & { size: number }}
 */
function acting(random, { body: name, has, inUniform = false, does }) {
    const body = BODIES[name]
    const hair = choose(random, inUniform ? body.hair.filter((name) => !TALL.includes(name)) : body.hair)
    const skin = choose(random, SKIN)
    const inDress = choose(random, body.clothes) === "dress" && !inUniform
    const trousers = inUniform ? "#1d2738" : body.trousers ?? choose(random, TROUSERS)
    const legs = inDress ? skin : trousers

    /** @type {import("../../sprites/sprite.js").Look["animations"]} */
    const animations = {}
    /** @type {Record<string, import("../../actors/actor.js").Doing>} */
    const states = {}
    for (const [key, { gesture = walk, uses = has, stands = false, seconds, ...doing }] of Object.entries(does)) {
        /** @type {import("../things.js").Thing["use"]} */
        const use = uses ? uses.use : (phase) => ({ ...gesture(phase), frame: {} })
        animations[key] = {
            // Whoever has something keeps it upright.
            frames: (phase) => frame(body, hair, use, phase, { stands, posture: uses ? null : gesture(phase), wobble: stands || uses ? 0 : body.wobble }),
            duration: seconds ?? [DOUBLE_STEP[0] * body.size, DOUBLE_STEP[1] * body.size],
            // What takes its own time begins at its beginning.
            keepsPhase: seconds === undefined,
        }
        states[key] = { ...doing, animation: key }
    }
    return {
        limbs: [
            { name: "farArm", shade: 0.7 },
            { name: "farLeg", color: legs, shade: 0.75 }, { name: "nearLeg", color: legs },
            ...inDress ? [{ name: "skirt" }] : [],
            { name: "torso" },
            { name: "head", color: skin },
            { name: "eye", color: "#1a1a1a" },
            ...Object.entries(body.details ?? {}).map(([name, { color, sharp }]) => ({ name, color, sharp })),
            { name: "hair", color: choose(random, body.hairColors) },
            ...inUniform ? [{ name: "helmet", color: "#1d2738" }, { name: "visor", color: "#a9c9d8" }] : [],
            ...has?.limbs(body.size) ?? [],
            { name: "nearArm", shade: 0.85 },
        ],
        size: body.size,
        colors: inUniform ? ["#2f3f5c"] : body.colors ?? ["#e4572e", "#2e86ab", "#f3a712", "#4c9f70", "#a23b72", "#5b5f97"],
        animations, states,
    }
}

/**
 * Someone who walks, and uses a thing or, with `waves`, waves from time to time.
 * @param {() => number} random
 * @param {{ body: keyof typeof BODIES, uses?: import("../things.js").Thing, waves?: boolean, speed: import("../../shapes.js").Range }} options
 */
function human(random, { body, uses, waves = false, speed }) {
    return acting(random, { body, has: uses, does: waves
        ? {
            walk: { speed, lasts: [0.5, 3], next: ["wave"] },
            wave: { gesture: wave, speed, lasts: [1.5, 3], next: ["walk"] },
        }
        : { walk: { speed, lasts: 60, next: ["walk"] } } })
}

/** The bodies of a style. */
function styleOf(style) {
    if (!Object.hasOwn(STYLES, style)) throw new Error(`ScreenEffects: there is no style "${style}", only ${Object.keys(STYLES).join(", ")}`)
    return STYLES[style]
}

/** The star of a disco in a style. */
const starOf = (style = "drawn") => styleOf(style).star

/**
 * Any body of a style.
 * @param {() => number} random
 * @param {string} [style] `"drawn"` or `"paper"`
 * @param {{ isAdult?: boolean }} [options]
 */
function bodyOf(random, style = "drawn", { isAdult = false } = {}) {
    const { adults, children } = styleOf(style)
    return choose(random, isAdult ? adults : [...adults, ...children])
}

module.exports = { human, acting, bodyOf, starOf, BODIES }
