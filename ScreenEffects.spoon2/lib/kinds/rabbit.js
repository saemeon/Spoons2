// A rabbit that hops, and sits up to look around. Its feet are at y = 0.

"use strict"

const { bones, oval } = require("../sprites/outline.js")

const BODY = [[-26, -9], [-29, -21], [-22, -32], [-7, -35], [8, -31], [17, -21], [14, -10], [0, -6], [-14, -5]]
const UPRIGHT = [[-22, -4], [-26, -16], [-21, -32], [-9, -44], [3, -47], [11, -39], [11, -22], [6, -6], [-8, -2]]
const HEAD = [[9, -24], [9, -35], [17, -43], [28, -41], [36, -33], [33, -25], [23, -21]]

/** The two ears, from the head up and back. `back` is how far they lie, from 0 to 1. */
const ear = (place, back, apart) => bones(place, 5, [[13, -168 + 62 * back + apart, 9], [13, -172 + 70 * back + apart, 3]])

/** A hop: off the ground for 0.7 of it, stretched at first and gathered when it lands. */
function hop(phase) {
    const flight = Math.min(1, phase / 0.7)
    const height = 26 * Math.sin(Math.PI * flight)
    const stretch = Math.sin(Math.PI * Math.min(1, phase / 0.5))
    const reach = phase > 0.3 && phase < 0.8 ? Math.sin(Math.PI * (phase - 0.3) / 0.5) : 0
    // The nose goes up first, and then down.
    const pitch = -0.3 * Math.cos(Math.PI * flight) * (phase < 0.7 ? 1 : (1 - phase) / 0.3)
    const at = ([x, y]) => [x, y - height + x * pitch]
    const hind = (dx, less) => bones(at([-12 + dx, -13]), 16, [[12, -12 - 52 * stretch * less, 9], [16, 78 - 125 * stretch * less, 5]])
    const front = (dx) => bones(at([9 + dx, -14]), 8, [[14, 4 + 52 * reach - 40 * stretch * (1 - reach), 5]])
    const limbs = {
        farHind: hind(5, 0.85), farFront: front(5), tail: oval(at([-28, -21]), 6.5, 6),
        farEar: ear(at([18, -39]), 0.2 + 0.7 * stretch, 14), body: BODY.map(at), nearHind: hind(0, 1), nearFront: front(0),
        head: HEAD.map(at), nearEar: ear(at([15, -39]), 0.2 + 0.7 * stretch, 0),
        eye: oval(at([25, -34]), 2.2, 2.8), nose: oval(at([35, -32]), 2, 1.7),
    }
    // Legs that stretch push it up from the ground, and do not go into it.
    const deep = Math.max(0, ...Object.values(limbs).flatMap((points) => points.map(([, y]) => y)))
    return Object.fromEntries(Object.entries(limbs).map(([name, points]) => [name, points.map(([x, y]) => [x, y - deep])]))
}

/** Sits up. An ear turns, and the nose goes up and down. */
function sit(phase) {
    const [twitch, sniff] = [Math.max(0, Math.sin(2 * Math.PI * phase)), 0.8 * Math.sin(12 * Math.PI * phase)]
    const up = ([x, y]) => [x - 8, y - 17]
    return {
        farHind: bones([-6, -10], 14, [[8, 30, 9], [16, 84, 5]]), farFront: bones([5, -30], 7, [[14, 38, 5]]), tail: oval([-25, -10], 6.5, 6),
        farEar: ear(up([18, -39]), 0.1 + 0.5 * twitch, 14), body: UPRIGHT, nearHind: bones([-12, -11], 17, [[8, 25, 10], [17, 84, 5]]), nearFront: bones([1, -30], 8, [[15, 30, 5]]),
        head: HEAD.map(up), nearEar: ear(up([15, -39]), 0.1, 0),
        eye: oval(up([25, -34]), 2.2, 2.8), nose: oval(up([35, -32 + sniff]), 2, 1.7),
    }
}

/** @type {import("../actors/actor.js").Kind} */
const rabbit = {
    limbs: [{ name: "farHind", shade: 0.72 }, { name: "farFront", shade: 0.72 }, { name: "farEar", shade: 0.75 }, { name: "tail", color: "#fbf7f0" }, { name: "body" }, { name: "nearFront", shade: 0.9 }, { name: "nearHind", shade: 0.9 }, { name: "nearEar", shade: 0.92 }, { name: "head" }, { name: "eye", color: "#1f1713" }, { name: "nose", color: "#d98a8f" }],
    size: [1.4, 1.75],
    colors: ["#a88462", "#8c8681", "#c9b59c", "#6f5746"],
    animations: { hop: { frames: hop, duration: [0.46, 0.54] }, sit: { frames: sit, duration: 1.1 } },
    states: {
        hop: { animation: "hop", speed: [240, 290], lasts: [1.4, 3], next: ["sit"] },
        sit: { animation: "sit", speed: 0, lasts: [0.9, 2], next: ["hop"] },
    },
}

module.exports = rabbit
