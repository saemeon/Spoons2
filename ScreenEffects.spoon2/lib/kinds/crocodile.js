// A crocodile that crawls, and stops to snap. Its feet are at y = 0.

"use strict"

const { bones, oval, lowest, raised, radians } = require("../sprites/outline.js")

const wave = (phase) => Math.sin(2 * Math.PI * phase)

function leg(phase, place, isHind) {
    const upper = 38 * Math.cos(2 * Math.PI * phase)
    const back = Math.max(0, -wave(phase))
    const lower = (isHind ? -28 : 16) + upper - 14 * back
    return bones(place, isHind ? 14 : 11, [[9, (isHind ? 30 : -24) + upper * 0.5, 9], [9, lower, 6.5], [3, (lower + 80) / 2, 6], [7, 84 - 30 * back, 5]])
}

/** `open` goes from 0, with the jaws shut, to 1. */
function frame(legs, { open = 0, sway = 0, lift = 0 }) {
    const neck = [44, -21 - lift]
    /** What turns around the joint of the jaws. */
    const turned = (angle) => ([x, y]) => [neck[0] + x * Math.cos(angle) - y * Math.sin(angle), neck[1] + x * Math.sin(angle) + y * Math.cos(angle)]
    const [upper, lower] = [turned(radians(-36 * open)), turned(radians(9 * open))]
    const tail = (share) => [-44 - 78 * share, -20 + 15 * share + sway * share * share * (1 - 0.4 * share)]
    const back = (share, up) => { const [x, y] = tail(share); return [x, y - up * (1 - share)] }
    const teeth = (at, y, down) => [0, 1, 2, 3, 4].map((index) => [[16 + 8 * index, y], [19 + 8 * index, y + down], [22 + 8 * index, y]].map(at))
    const ridge = [...[0.8, 0.6, 0.4, 0.2, 0.02].map((share) => back(share, 12)), [-28, -33], [-12, -35], [4, -36], [20, -34], [34, -31 - lift / 2]]
    const limbs = {
        farHind: leg(legs + 0.5, [-26, -17], true), farFront: leg(legs + 0.75, [28, -16], false),
        ...Object.fromEntries(ridge.map(([x, y], index) => [`scale${index}`, [[x - 5, y + 3], [x - 1.5, y - 5], [x + 5, y + 3]]])),
        body: [tail(1), back(0.66, 12), back(0.33, 12.5), back(0, 13), [-20, -35], [6, -36.5], [30, -34 - lift / 2], [48, -31 - lift], [54, -20 - lift], [42, -11 - lift / 2], [14, -7], [-18, -7], [-42, -10], back(0.4, -9), back(0.75, -7)],
        belly: [[-38, -11], [-10, -13], [22, -13], [46, -14 - lift / 2], [40, -9.5 - lift / 2], [14, -6], [-18, -6]],
        ...Object.fromEntries(teeth(upper, 1, 5).map((points, index) => [`tooth${index}`, points])), ...Object.fromEntries(teeth(lower, 1.5, -5).map((points, index) => [`lowTooth${index}`, points])),
        throat: [turned(0)([-2, 0]), upper([22, 0]), upper([16, 1.5]), lower([16, 2]), lower([22, 3])],
        jaw: [[-4, 0], [18, 1], [58, 1.5], [59, 5], [32, 8], [4, 10], [-6, 7]].map(lower),
        head: [[-6, -9], [4, -14], [13, -13], [22, -8], [48, -7], [56, -10], [62, -5], [60, 1.5], [30, 1.5], [6, 3], [-6, 3]].map(upper),
        brow: oval(upper([9, -13]), 6.5, 5), eye: oval(upper([10.5, -13.5]), 3, 3.2), pupil: [[10.5, -16.5], [11.5, -13.5], [10.5, -10.5], [9.5, -13.5]].map(upper), nostril: oval(upper([57, -7]), 1.6, 1.2),
        nearHind: leg(legs, [-32, -17], true), nearFront: leg(legs + 0.25, [22, -16], false),
    }
    // On its lowest foot
    return raised(limbs, lowest([limbs.farHind, limbs.farFront, limbs.nearHind, limbs.nearFront]))
}

/** @type {import("../actors/actor.js").Kind} */
const crocodile = {
    limbs: [
        { name: "farHind", shade: 0.66 }, { name: "farFront", shade: 0.66 }, ...Array.from({ length: 10 }, (_, index) => ({ name: `scale${index}`, shade: 0.68, sharp: true })),
        { name: "body" }, { name: "belly", color: "#cdd59a" }, { name: "throat", color: "#a8323a" },
        ...[0, 1, 2, 3, 4].flatMap((index) => [{ name: `tooth${index}`, color: "#fdfaf0", sharp: true }, { name: `lowTooth${index}`, color: "#fdfaf0", sharp: true }]),
        { name: "jaw", shade: 0.86 }, { name: "head" }, { name: "brow", shade: 0.86 }, { name: "eye", color: "#f4d24a" }, { name: "pupil", color: "#1a1a14" }, { name: "nostril", color: "#26331c" },
        { name: "nearHind", shade: 0.9 }, { name: "nearFront", shade: 0.9 },
    ],
    size: [1.7, 1.95],
    colors: ["#5f8a3e", "#6b8f45", "#547d42"],
    reach: 260,
    animations: {
        crawl: { frames: (phase) => frame(phase, { sway: 7 * wave(phase), open: 0.05 }), duration: [0.75, 0.85] },
        // The jaws open slowly, and shut twice.
        snap: { frames: (phase) => {
            const open = phase < 0.45 ? Math.sin(Math.PI * phase / 0.9) : phase < 0.52 ? 1 - (phase - 0.45) / 0.07 : phase < 0.7 ? 0.8 * Math.sin(Math.PI * (phase - 0.52) / 0.36) : Math.max(0, 0.8 - (phase - 0.7) * 11)
            return frame(0.22, { open: Math.max(0.05, open), lift: 7 * Math.min(1, 1.6 * Math.sin(Math.PI * phase)), sway: 8 * wave(2 * phase) })
        }, duration: 2.2 },
    },
    states: {
        crawl: { animation: "crawl", speed: [100, 120], lasts: [2.6, 5], next: ["snap"] },
        snap: { animation: "snap", speed: 0, lasts: 2.1, next: ["crawl"] },
    },
}

module.exports = crocodile
