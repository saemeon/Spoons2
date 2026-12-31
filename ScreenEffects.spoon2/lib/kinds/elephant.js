// An elephant that plods, swings its trunk, and stops to trumpet. Its feet are at y = 0.

"use strict"

const { bones, oval } = require("../sprites/outline.js")

const BODY = [[-56, -36], [-66, -58], [-62, -84], [-42, -100], [-12, -104], [16, -100], [36, -86], [40, -60], [28, -38], [0, -31], [-30, -31]]
const HEAD = [[26, -74], [30, -98], [44, -110], [62, -106], [74, -90], [76, -72], [66, -58], [48, -54], [34, -60]]
const EAR = [[48, -98], [34, -106], [18, -98], [12, -78], [20, -58], [32, -54], [42, -64], [48, -80]]
const TUSK = [[62, -62], [72, -56], [84, -58], [91, -66], [83, -51], [68, -48], [60, -54]]

const wave = (phase) => Math.sin(2 * Math.PI * phase)
const moved = (points, dx, dy) => points.map(([x, y]) => [x + dx, y + dy])

/** A leg like a pillar. It bends only on its way back to the front. */
function leg(phase, place) {
    const upper = 18 * Math.cos(2 * Math.PI * phase)
    const lower = upper - 26 * Math.max(0, -wave(phase))
    return bones(place, 24, [[20, upper, 18], [20, lower, 20]])
}

/** `raised` is from 0, where the trunk hangs down, to 1, where it points up. */
function frame(legs, { raised = 0, sway = 0, flap = 0, nod = 0 }) {
    const up = (hanging, high) => hanging + (high - hanging) * raised
    return {
        farHind: leg(legs + 0.55, [-34, -39]),
        farFront: leg(legs + 0.3, [26, -39]),
        nearHind: leg(legs + 0.05, [-44, -39]),
        nearFront: leg(legs + 0.8, [14, -39]),
        tail: bones([-62, -80], 5, [[16, -28 + sway, 4], [14, -8 + sway, 3], [7, sway, 8]]),
        body: BODY,
        trunk: bones([66, -76 + nod], 24, [[15, up(38, 72), 18], [15, up(14 + sway * 0.6, 112), 14], [15, up(-4 + sway, 148), 11], [13, up(24 + sway * 1.4, 120), 9]]),
        tusk: moved(TUSK, 0, nod),
        head: moved(HEAD, 0, nod),
        // The ear hangs on its front edge, at 48.
        ear: moved(EAR, 0, nod).map(([x, y]) => [48 + (x - 48) * (1 - 0.35 * flap), y]),
        eye: oval([62, -88 + nod], 2.6, 3),
    }
}

/** @type {import("../actors/actor.js").Kind} */
const elephant = {
    limbs: [{ name: "farHind", shade: 0.68 }, { name: "farFront", shade: 0.68 }, { name: "tail", shade: 0.6 }, { name: "nearHind", shade: 0.92 }, { name: "nearFront", shade: 0.92 }, { name: "body" }, { name: "trunk", shade: 0.94 }, { name: "tusk", color: "#f7efd9" }, { name: "head" }, { name: "ear", shade: 0.8 }, { name: "eye", color: "#1b1b1f" }],
    size: [1.7, 1.95],
    colors: ["#8d95a3", "#9a9aa6", "#868c96"],
    reach: 260,
    animations: {
        walk: { frames: (phase) => frame(phase, { sway: 12 * wave(phase), flap: 0.5 + 0.5 * wave(2 * phase), nod: 1.5 * wave(2 * phase) }), duration: [1.25, 1.4] },
        // The trunk goes up and comes down again, and the ears flap.
        trumpet: { frames: (phase) => {
            const raised = Math.min(1, 1.5 * Math.sin(Math.PI * phase))
            return frame(0.25, { raised, sway: 5 * wave(4 * phase), flap: 0.5 - 0.5 * Math.cos(12 * Math.PI * phase), nod: -5 * raised })
        }, duration: 2.6 },
    },
    states: {
        walk: { animation: "walk", speed: [120, 145], lasts: [4, 7], next: ["trumpet"] },
        trumpet: { animation: "trumpet", speed: 0, lasts: 2.5, next: ["walk"] },
    },
}

/** A young one, with quicker steps. @type {import("../actors/actor.js").Kind} */
const calf = {
    ...elephant, size: [0.85, 0.95], reach: 170,
    animations: { ...elephant.animations, walk: { ...elephant.animations.walk, duration: 0.68 } },
}

module.exports = { elephant, calf }
