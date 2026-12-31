// A cat that runs, sits, and lifts a paw. Its feet are at y = 0.

"use strict"

const { bones, oval, lowest, raised } = require("../sprites/outline.js")

const wave = (phase) => Math.sin(2 * Math.PI * phase)
const moved = (points, x, y) => points.map(([a, b]) => [a + x, b + y])

/** The head around the point where it is on the neck. `blink` goes from 0 to 1, where the eye is shut. */
function head(x, y, { blink = 0, ear = 0 } = {}) {
    const all = {
        farEar: [[6, -13], [13 + ear, -27], [17, -11]],
        head: [[-11, -3], [-8, -13], [3, -17], [15, -14], [22, -5], [20, 4], [10, 9], [-3, 8]],
        nearEar: [[-7, -11], [-5 + ear, -28], [6, -15]], innerEar: [[-4, -14], [-4 + ear, -23], [2, -15]],
        cheek: [[12, 0], [20, -2], [23, 2], [18, 7], [11, 6]], nose: [[20, -3], [25, -3], [22.5, 0.5]],
        eye: oval([12, -5], 3, 3.6 * (1 - blink) + 0.4), pupil: oval([13, -5], 1.2, 3 * (1 - blink) + 0.3),
        whiskers: [[15, 3], [33, 0], [15, 3.8], [33, 5], [15, 4.4]],
    }
    return Object.fromEntries(Object.entries(all).map(([name, points]) => [name, moved(points, x, y)]))
}

const stripes = (places, dy) => Object.fromEntries(places.map(([x, y, tall, lean], index) => [`stripe${index}`, [[x - 2.6, y + dy], [x + 2.6, y + dy], [x + lean, y + tall + dy]]]))

/** A bound: stretched at 0, and gathered at 0.5. */
function run(phase) {
    const stretch = Math.cos(2 * Math.PI * phase)
    const leg = (place, angle, fold, isHind) => bones(place, isHind ? 14 : 9, [[14, angle + (isHind ? 14 : 0), isHind ? 8 : 6], [14, angle - fold, 5], [6, angle - fold + 60, 4.5]])
    const front = (late) => 44 * Math.cos(2 * Math.PI * (phase - late)) + 4
    const hind = (late) => -46 * Math.cos(2 * Math.PI * (phase - late)) + 4
    const folds = (late) => 34 * Math.max(0, -Math.cos(2 * Math.PI * (phase - late)))
    const [arch, bob] = [5 * (1 - stretch), 2 * wave(phase)]
    const limbs = {
        tail: bones([-28, -36], 7, [[15, -100 + 12 * stretch, 6], [14, -120 + 20 * wave(phase), 5.5], [13, -145 + 26 * wave(phase - 0.1), 4]]),
        farHind: leg([-19, -28], hind(0.08), folds(0.08), true), farFront: leg([17, -28], front(0.08), folds(0.08), false),
        body: [[-31, -30], [-30, -41], [-14, -43 - arch], [4, -42 - arch], [20, -43], [28, -36], [23, -24], [6, -22 - arch / 2], [-12, -22 - arch / 2], [-26, -22]],
        ...stripes([[-18, -42, 12, -2], [-8, -44, 13, 0], [2, -43, 12, 2]], -arch),
        nearHind: leg([-22, -28], hind(0), folds(0), true), nearFront: leg([14, -28], front(0), folds(0), false),
        ...head(31, -45 + bob, { ear: -5 }),
    }
    return raised(limbs, lowest([limbs.nearHind, limbs.farHind, limbs.nearFront, limbs.farFront]) + 5 * Math.max(0, stretch))
}

/** `lift` is how high the near paw is, from 0 to 1. */
function sit(phase, lift) {
    const swish = 16 * wave(phase)
    const blink = phase > 0.42 && phase < 0.5 ? 1 : 0
    return {
        tail: bones([-19, -7], 7, [[14, -84, 6], [13, -100 + swish, 5.5], [12, -130 + 2 * swish, 4]]),
        farHind: oval([-3, -4], 12, 4.5), farFront: bones([12, -30], 9, [[15, 4, 7], [12, 0, 6], [6, 70, 5]]),
        body: [[-22, -3], [-25, -15], [-18, -32], [-4, -46], [9, -51], [17, -44], [18, -28], [12, -10], [6, -2], [-10, 0]],
        ...stripes([[-19, -29, 9, 6], [-12, -38, 10, 7], [-22, -18, 8, 7]], 0),
        nearHind: [[-20, -2], [-20, -14], [-9, -20], [2, -13], [9, -5], [12, 0], [-8, 0]],
        nearFront: bones([9, -31], 10, [[14, 6 + 62 * lift, 7.5], [12, 2 + 118 * lift, 6.5], [5, 70 + 70 * lift, 5.5]]),
        ...head(15, -57 - 2 * lift, { blink, ear: 3 * Math.max(0, wave(2 * phase)) }),
    }
}

/** @type {import("../actors/actor.js").Kind} */
const cat = {
    limbs: [
        { name: "tail", shade: 0.86 }, { name: "farHind", shade: 0.72 }, { name: "farFront", shade: 0.72 }, { name: "body" }, ...[0, 1, 2].map((index) => ({ name: `stripe${index}`, shade: 0.68 })),
        { name: "nearHind", shade: 0.95 }, { name: "nearFront", shade: 0.92 }, { name: "farEar", shade: 0.75, sharp: true }, { name: "head" }, { name: "nearEar", sharp: true }, { name: "innerEar", color: "#f0a9a0", sharp: true },
        { name: "cheek", color: "#fdf3e6" }, { name: "nose", color: "#d9707a", sharp: true }, { name: "eye", color: "#bfe07a" }, { name: "pupil", color: "#17161c" }, { name: "whiskers", color: "#fdf8f0", sharp: true },
    ],
    size: 1.35,
    colors: ["#e59a4c", "#8d8f9b", "#c98f5e", "#5a5560"],
    animations: {
        run: { frames: run, duration: 0.42, keepsPhase: true },
        sit: { frames: (phase) => sit(phase, 0), duration: 2.2 },
        paw: { frames: (phase) => sit(phase, Math.max(0, Math.sin(4 * Math.PI * phase)) * Math.min(1, 3 * Math.sin(Math.PI * phase))), duration: 1.5 },
    },
    states: {
        run: { animation: "run", speed: 560, lasts: 60, next: ["run"], on: { near: "sit", home: "home" } },
        sit: { animation: "sit", speed: 0, lasts: [1, 2], next: ["paw", "sit"], on: { far: "run", home: "home" } },
        paw: { animation: "paw", speed: 0, lasts: 1.4, next: ["sit"], on: { far: "run", home: "home" } },
        home: { animation: "run", speed: 480, lasts: 60, next: ["home"] },
    },
}

module.exports = cat
