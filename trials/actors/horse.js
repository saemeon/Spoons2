// A horse in gallop, seen from the side. Its hooves are at y = 0.

"use strict"

const { smooth, limb } = require("./outline.js")

const BODY = [[-45, -54], [-37, -62], [-22, -62], [-6, -59], [10, -63], [24, -74], [36, -87], [40, -95], [44, -89], [52, -80], [62, -70], [60, -65], [53, -66], [43, -72], [36, -62], [31, -48], [20, -38], [2, -35], [-18, -37], [-30, -36], [-41, -40]]
const MANE = [[8, -63], [16, -72], [26, -84], [38, -95], [35, -86], [27, -75], [17, -65]]

const swing = (phase) => Math.cos(2 * Math.PI * phase)
// How far a leg is folded: only on its way back to the front.
const fold = (phase) => Math.max(0, -Math.sin(2 * Math.PI * phase))

function frontLeg(phase, [x, y]) {
    const upper = 42 * swing(phase) + 12 * fold(phase)
    const lower = upper - 85 * fold(phase)
    return limb([x, y], 13, [[23, upper, 6.5], [15, lower, 4], [5, lower + 15, 5.5]])
}

function hindLeg(phase, [x, y]) {
    const upper = -14 + 40 * swing(phase) + 15 * fold(phase)
    const lower = upper + 24 - 80 * fold(phase)
    return limb([x, y], 19, [[22, upper, 7.5], [17, lower, 4.5], [5, lower + 12, 5.5]])
}

function draw(phase) {
    const beat = 2 * Math.PI * phase
    const [lift, pitch] = [3 * Math.sin(beat + 0.6), 0.05 * Math.sin(beat)]
    // The body rocks, and everything on it.
    const rock = ([x, y]) => [x, y + lift + x * pitch]
    const nod = 4 * Math.sin(beat - 0.5)
    const head = ([x, y]) => rock([x + (x > 20 && y < -60 ? nod * 0.4 : 0), y + (x > 20 && y < -60 ? nod * 0.5 : 0)])
    const tail = 6 * Math.sin(beat)
    return {
        farHind: hindLeg(phase + 0.12, rock([-31, -46])),
        farFront: frontLeg(phase + 0.62, rock([25, -47])),
        tail: limb(rock([-42, -58]), 5, [[12, -62 + tail, 8], [14, -48 + 2 * tail, 8], [12, -32 + 3 * tail, 2]]),
        nearHind: hindLeg(phase, rock([-34, -46])),
        nearFront: frontLeg(phase + 0.5, rock([22, -47])),
        body: smooth(BODY.map(head)),
        mane: smooth(MANE.map(head)),
    }
}

module.exports = {
    limbs: [{ name: "farHind", shade: 0.6 }, { name: "farFront", shade: 0.6 }, { name: "tail", shade: 0.35 }, { name: "nearHind", shade: 1 }, { name: "nearFront", shade: 1 }, { name: "body", shade: 1 }, { name: "mane", shade: 0.35 }],
    draw,
    gait: { views: 8, seconds: [0.46, 0.54] },
    size: [1.5, 2],
    tilts: false,
}
