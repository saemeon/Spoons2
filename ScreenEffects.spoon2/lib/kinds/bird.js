// Birds seen from the side. How they fly is the same for all, and each look says what is drawn.

"use strict"

const { oval, radians } = require("../sprites/outline.js")

/** @typedef {import("../sprites/outline.js").Corner} Corner */

/**
 * `pose` gives the points of all limbs for wings that are lifted by some degrees; their tips can lag
 * behind, so they bend. `beat` is how many times as long a beat of the wings takes as that of a small
 * bird, and `count` how many there are in a flock.
 * @typedef {{ limbs: import("../sprites/sprite.js").Limb[], size: import("../shapes.js").Range, colors: string[], beat: number, count: [number, number], pose: (lift: number, tipLift: number) => import("../sprites/animation.js").Frame }} Look
 */

/** How high the elbow and the tip of a wing are, for the lengths of its two parts. */
function heights(lift, tipLift, inner, outer) {
    const elbow = -inner * Math.sin(radians(lift))
    return [elbow, elbow - outer * Math.sin(radians(tipLift))]
}

/** @type {(points: Corner[], forward: number) => Corner[]} */
const ahead = (points, forward) => points.map(([x, y]) => [x + forward, y])

/** @type {Corner[]} */
const SMALL = [[17, -2], [12, -5], [6, -5], [-6, -3], [-22, -3], [-23, 1], [-8, 3], [4, 4], [11, 1]]

/** Dark, and as simple as birds far away. @type {Look} */
const drawn = {
    limbs: [{ name: "farWing", shade: 0.6 }, { name: "body" }, { name: "nearWing" }],
    size: [0.7, 1.4], colors: ["#2b2f3a", "#3d4557", "#5a4a42"], beat: 1, count: [25, 40],
    pose(lift, tipLift) {
        const [elbow, tip] = heights(lift, tipLift, 13, 19)
        /** @type {Corner[]} */
        const wing = [[7, -3], [6, elbow * 0.6 - 3], [3, elbow - 3], [-10, tip - 3], [-7, elbow - 1], [-6, -2]]
        return { farWing: ahead(wing, 3), body: SMALL, nearWing: wing }
    },
}

/** @type {Record<string, Corner[]>} */
const CRANE = {
    tail: [[-6, -1], [-34, -17], [-12, 5]],
    neck: [[7, -2], [26, -21], [29, -19], [12, 5]],
    head: [[25, -21], [29, -23], [38, -15], [28, -18]],
    body: [[-14, 1], [0, -6], [14, 1], [0, 9]],
    fold: [[-14, 1], [14, 1], [0, 9]],
}

/** A crane that is folded of paper: its wings stay flat. @type {Look} */
const paper = {
    limbs: [
        { name: "farWing", shade: 0.7, sharp: true }, { name: "tail", shade: 0.85, sharp: true }, { name: "neck", shade: 0.92, sharp: true },
        { name: "head", shade: 0.75, sharp: true }, { name: "body", sharp: true }, { name: "fold", shade: 0.8, sharp: true }, { name: "nearWing", shade: 0.96, sharp: true },
    ],
    size: [0.9, 1.4], colors: ["#f25f5c", "#ffd35c", "#4fb3bf", "#f7f3ea", "#9b7ede", "#7cc576"], beat: 1.5, count: [18, 26],
    pose(lift) {
        const [, tip] = heights(lift, lift, 0, 36)
        /** @type {Corner[]} */
        const wing = [[10, 0], [-3, tip], [-11, tip * 0.94], [-10, 1]]
        return { ...CRANE, farWing: ahead(wing, 3), nearWing: wing }
    },
}

/** @type {Record<string, Corner[]>} */
const PARROT = {
    tail: [[-14, -3], [-34, 0], [-50, 6], [-32, 6], [-13, 3]],
    body: [[21, -7], [16, -12], [8, -10], [-4, -6], [-18, -3], [-16, 3], [-2, 6], [10, 4], [19, 0]],
    beak: [[19, -9], [25, -7], [25, 0], [22, -2], [19, -3]],
    cheek: oval([16, -6], 3.6, 3.4),
    eye: oval([16.5, -7], 1.2, 1.2),
}

/** Bright, with a long tail and wings of three colours. @type {Look} */
const parrot = {
    limbs: [
        { name: "farFeathers", color: "#2458a8" }, { name: "farWing", shade: 0.7 }, { name: "tail", shade: 0.8 }, { name: "body" },
        { name: "beak", color: "#33302e" }, { name: "cheek", color: "#fdf6e8" }, { name: "eye", color: "#1a1a1a" },
        { name: "nearFeathers", color: "#2f73d6" }, { name: "band", color: "#ffc93c" }, { name: "nearWing" },
    ],
    size: [1, 1.5], colors: ["#e23d3d", "#e23d3d", "#2ea85c", "#f08a24"], beat: 1.3, count: [12, 18],
    pose(lift, tipLift) {
        const [elbow, tip] = heights(lift, tipLift, 15, 21)
        /** @type {(share: number) => Corner[]} A wing that reaches a share of the way to its tip, and as far back */
        const wing = (share) => [[9, -4], [8, elbow * 0.6 - 4], [5, elbow - 4], [5 - 17 * share, elbow + (tip - elbow) * share - 4], [2 - 13 * share, elbow - 1], [4 - 14 * share, -3]]
        return { ...PARROT, farWing: ahead(wing(0.5), 3), farFeathers: ahead(wing(1), 3), nearFeathers: wing(1), band: wing(0.72), nearWing: wing(0.45) }
    },
}

/** @type {Record<string, Corner[]>} */
const GULL = {
    tail: [[-14, -3], [-27, -4], [-28, 1], [-14, 2]],
    body: [[21, -5], [17, -9], [11, -8], [2, -6], [-12, -4], [-18, -1], [-8, 4], [6, 5], [15, 1]],
    beak: [[20, -6], [28, -3], [27, -1], [19, -2]],
    eye: oval([16.5, -5.5], 1.1, 1.1),
}

/** White, with long grey wings that have dark tips. @type {Look} */
const gull = {
    limbs: [
        { name: "farTip", color: "#23272e" }, { name: "farWing", color: "#7f8b99" }, { name: "tail", shade: 0.9 }, { name: "body" },
        { name: "beak", color: "#f2a81d" }, { name: "eye", color: "#1a1a1a" }, { name: "nearTip", color: "#2d323a" }, { name: "nearWing", color: "#a9b5c2" },
    ],
    size: [1, 1.6], colors: ["#ffffff", "#f4f6f8"], beat: 2, count: [12, 18],
    pose(lift, tipLift) {
        const [elbow, tip] = heights(lift, tipLift, 16, 30)
        /** @type {(share: number) => Corner[]} */
        const wing = (share) => [[8, -3], [8, elbow * 0.6 - 3], [6, elbow - 3], [6 - 20 * share, elbow + (tip - elbow) * share - 3], [-4, elbow + 1], [-5, -2]]
        return { ...GULL, farTip: ahead(wing(1), 3), farWing: ahead(wing(0.75), 3), nearTip: wing(1), nearWing: wing(0.75) }
    },
}

/** @type {Record<string, Look>} */
const LOOKS = { drawn, paper, parrot, gull }

const beating = (phase) => 12 + 52 * Math.cos(2 * Math.PI * phase)

/**
 * A bird of some look.
 * @param {string} [style] `"drawn"`, `"paper"`, `"parrot"` or `"gull"`
 * @returns {import("../actors/actor.js").Kind & { count: [number, number] }}
 */
function birdOf(style = "drawn") {
    if (!Object.hasOwn(LOOKS, style)) throw new Error(`ScreenEffects: there are no birds "${style}", only ${Object.keys(LOOKS).join(", ")}`)
    const { pose, beat, ...look } = LOOKS[style]
    const flap = (phase) => pose(beating(phase), beating(phase - 0.12))
    return {
        ...look,
        tilts: true,
        animations: {
            flap: { frames: flap, duration: [0.32 * beat, 0.46 * beat] },
            glide: { frames: [pose(24, 30)], duration: 1 },
            flutter: { frames: flap, duration: [0.2 * beat, 0.26 * beat] },
        },
        states: {
            flap: { animation: "flap", speed: [300, 340], lasts: [0.8, 2.5], next: ["flap", "glide"], on: { bang: "startled" } },
            glide: { animation: "glide", speed: [290, 320], lasts: [0.4, 1], next: ["flap"], on: { bang: "startled" } },
            startled: { animation: "flutter", speed: [480, 560], lasts: [0.7, 1.4], next: ["flap"], flees: true },
        },
    }
}

module.exports = { birdOf, LOOKS }
