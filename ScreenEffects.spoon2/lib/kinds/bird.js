// A small bird seen from the side.

"use strict"

const { radians } = require("../sprites/outline.js")

const BODY = [[17, -2], [12, -5], [6, -5], [-6, -3], [-22, -3], [-23, 1], [-8, 3], [4, 4], [11, 1]]

/** A wing that is lifted by some degrees; its tip can lag behind, so it bends. */
function wing(lift, tipLift, forward) {
    const elbow = -13 * Math.sin(radians(lift))
    const tip = elbow - 19 * Math.sin(radians(tipLift))
    return [[7 + forward, -3], [6 + forward, elbow * 0.6 - 3], [3 + forward, elbow - 3], [-10 + forward, tip - 3], [-7 + forward, elbow - 1], [-6 + forward, -2]]
}

const spread = (lift, tipLift) => ({ farWing: wing(lift, tipLift, 3), body: BODY, nearWing: wing(lift, tipLift, 0) })
const beat = (phase) => 12 + 52 * Math.cos(2 * Math.PI * phase)

/** @type {import("../actors/actor.js").Kind} */
const bird = {
    limbs: [{ name: "farWing", shade: 0.6 }, { name: "body" }, { name: "nearWing" }],
    size: [0.7, 1.4],
    colors: ["#2b2f3a", "#3d4557", "#5a4a42"],
    tilts: true,
    animations: {
        flap: { frames: (phase) => spread(beat(phase), beat(phase - 0.12)), duration: [0.32, 0.46] },
        glide: { frames: [spread(24, 30)], duration: 1 },
        flutter: { frames: (phase) => spread(beat(phase), beat(phase - 0.12)), duration: [0.2, 0.26] },
    },
    states: {
        flap: { animation: "flap", speed: [300, 340], lasts: [0.8, 2.5], next: ["flap", "glide"], on: { bang: "startled" } },
        glide: { animation: "glide", speed: [290, 320], lasts: [0.4, 1], next: ["flap"], on: { bang: "startled" } },
        startled: { animation: "flutter", speed: [480, 560], lasts: [0.7, 1.4], next: ["flap"], flees: true },
    },
}

module.exports = bird
