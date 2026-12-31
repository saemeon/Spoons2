// A lion that walks, and stops to roar. Its feet are at y = 0.

"use strict"

const { bones, oval, end, radians } = require("../sprites/outline.js")

const BODY = [[-46, -38], [-52, -52], [-46, -66], [-26, -70], [0, -68], [22, -72], [36, -62], [36, -42], [22, -33], [0, -31], [-24, -34]]

const wave = (phase) => Math.sin(2 * Math.PI * phase)

function leg(phase, place, isHind) {
    const upper = 24 * Math.cos(2 * Math.PI * phase)
    const back = Math.max(0, -wave(phase))
    const lower = upper - 34 * back
    return bones(place, isHind ? 21 : 17, [[20, upper + (isHind ? 10 : 4) * (1 - back), 12], [18, lower - (isHind ? 8 : 0) * (1 - back), 9], [3, lower + (80 - lower) / 2, 8], [6, 84 - 40 * back, 7]])
}

/** `roar` goes from 0, with the mouth shut, to 1, where the head is up and the mouth wide open. */
function frame(legs, { roar = 0, sway = 0, nod = 0, shake = 0 }) {
    const [x, y] = [44, -72 + nod - 5 * roar]
    const tilt = radians(-20 * roar)
    const onHead = ([a, b]) => [x + a * Math.cos(tilt) - b * Math.sin(tilt), y + a * Math.sin(tilt) + b * Math.cos(tilt)]
    // The lower jaw turns around its joint.
    const open = radians(46 * roar)
    const jaw = ([a, b]) => onHead([6 + (a - 6) * Math.cos(open) - (b - 6) * Math.sin(open), 6 + (a - 6) * Math.sin(open) + (b - 6) * Math.cos(open)])
    /** Hair that stands out in locks. */
    const mane = (size, count, turn) => Array.from({ length: 2 * count }, (_, index) => {
        const angle = Math.PI * index / count + turn
        const far = size * (index % 2 ? 0.86 : 1 + 0.05 * shake * Math.sin(index * 2.4))
        return onHead([-5 + far * Math.cos(angle), 4 + 1.12 * far * Math.sin(angle)])
    })
    /** @type {[number, number, number][]} */
    const tail = [[20, -58 + sway, 4], [18, -28 + sway, 3.5], [16, -70 + 2 * sway, 3]]
    return {
        farHind: leg(legs + 0.5, [-33, -43], true), farFront: leg(legs + 0.75, [27, -43], false),
        tail: bones([-48, -58], 6, tail), tuft: oval(end([-48, -58], tail), 7, 5.5),
        nearHind: leg(legs, [-37, -43], true), nearFront: leg(legs + 0.25, [20, -43], false),
        body: BODY, mane: mane(31, 11, 0), innerMane: mane(23, 9, 0.2),
        farEar: oval(onHead([2, -19]), 5, 5.5), mouth: [[5, 3], [24, 2], [23, 6], [20, 8]].map(([a, b], index) => index < 2 ? onHead([a, b]) : jaw([a, b])),
        jaw: [[4, 5], [22, 5], [24, 8], [17, 13], [5, 14]].map(jaw),
        head: [[-10, -2], [-7, -14], [4, -18], [14, -14], [22, -7], [28, -3], [27, 4], [17, 7], [4, 9], [-6, 9]].map(onHead),
        snout: [[17, -4], [27, -4], [28, 3], [20, 6.5], [15, 3]].map(onHead), nose: [[23, -7], [30, -5], [27, -1]].map(onHead),
        nearEar: oval(onHead([-5, -16]), 5.5, 6), innerEar: oval(onHead([-5, -15.5]), 2.8, 3.4),
        eye: oval(onHead([12, -8]), 2, 2.4 - 1.4 * roar),
    }
}

/** @type {import("../actors/actor.js").Kind} */
const lion = {
    limbs: [
        { name: "farHind", shade: 0.7 }, { name: "farFront", shade: 0.7 }, { name: "tail", shade: 0.88 }, { name: "tuft", color: "#6e3816" },
        { name: "body" }, { name: "nearHind", shade: 0.93 }, { name: "nearFront", shade: 0.93 }, { name: "mane", color: "#7d3f18" }, { name: "innerMane", color: "#a3561f" },
        { name: "farEar", shade: 0.75 }, { name: "mouth", color: "#7a1f24" }, { name: "jaw", shade: 0.9 }, { name: "head" }, { name: "snout", color: "#f8e6c4" }, { name: "nose", color: "#4a2620" },
        { name: "nearEar", shade: 0.92 }, { name: "innerEar", color: "#8a5230" }, { name: "eye", color: "#1f1510" },
    ],
    size: [1.65, 1.8],
    colors: ["#dfa349", "#d99a45", "#e3ad58"],
    reach: 200,
    animations: {
        walk: { frames: (phase) => frame(phase, { sway: 12 * wave(phase), nod: 1.5 * wave(2 * phase) }), duration: [0.95, 1.05] },
        roar: { frames: (phase) => {
            const roar = Math.min(1, 1.7 * Math.sin(Math.PI * phase))
            return frame(0.22, { roar, sway: 14 * wave(2 * phase), shake: roar * wave(9 * phase) })
        }, duration: 2.2 },
    },
    states: {
        walk: { animation: "walk", speed: [120, 140], lasts: [3, 6], next: ["roar"] },
        roar: { animation: "roar", speed: 0, lasts: 2.1, next: ["walk"] },
    },
}

module.exports = lion
