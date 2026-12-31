// A small bird seen from the side.

"use strict"

const { smooth, radians } = require("./outline.js")

const BODY = [[17, -2], [12, -5], [6, -5], [-6, -3], [-22, -3], [-23, 1], [-8, 3], [4, 4], [11, 1]]

/** A wing that is `lift` degrees above the body; its tip follows later, so it bends. */
function wing(phase, forward) {
    const lift = (at) => 12 + 52 * Math.cos(2 * Math.PI * at)
    const elbow = -13 * Math.sin(radians(lift(phase)))
    const tip = elbow - 19 * Math.sin(radians(lift(phase - 0.12)))
    return smooth([[7 + forward, -3], [6 + forward, elbow * 0.6 - 3], [3 + forward, elbow - 3], [-10 + forward, tip - 3], [-7 + forward, elbow - 1], [-6 + forward, -2]])
}

module.exports = {
    limbs: [{ name: "farWing", shade: 0.6 }, { name: "body", shade: 1 }, { name: "nearWing", shade: 1 }],
    draw: (phase) => ({ farWing: wing(phase, 3), body: smooth(BODY), nearWing: wing(phase, 0) }),
    // Phase 0 has the wings up. In a glide they stay a little up.
    gait: { views: 4, seconds: [0.3, 0.44], pause: { phase: 0.2, chance: 0.18, seconds: [0.4, 0.9] } },
    size: [0.7, 1.5],
    tilts: true,
}
