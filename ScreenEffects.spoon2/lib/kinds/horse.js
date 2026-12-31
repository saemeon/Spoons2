// A horse in gallop, seen from the side. Its hooves are at y = 0.

"use strict"

const { bones } = require("../sprites/outline.js")

const BODY = [[-45, -54], [-37, -62], [-22, -62], [-6, -59], [10, -63], [24, -74], [36, -87], [40, -95], [44, -89], [52, -80], [62, -70], [60, -65], [53, -66], [43, -72], [36, -62], [31, -48], [20, -38], [2, -35], [-18, -37], [-30, -36], [-41, -40]]
const MANE = [[8, -63], [16, -72], [26, -84], [38, -95], [35, -86], [27, -75], [17, -65]]

const swing = (phase) => Math.cos(2 * Math.PI * phase)
// How far a leg is folded: only on its way back to the front.
const fold = (phase) => Math.max(0, -Math.sin(2 * Math.PI * phase))

function frontLeg(phase, place) {
    const upper = 42 * swing(phase) + 12 * fold(phase)
    const lower = upper - 85 * fold(phase)
    return bones(place, 13, [[23, upper, 6.5], [15, lower, 4], [5, lower + 15, 5.5]])
}

function hindLeg(phase, place) {
    const upper = -14 + 40 * swing(phase) + 15 * fold(phase)
    const lower = upper + 24 - 80 * fold(phase)
    return bones(place, 19, [[22, upper, 7.5], [17, lower, 4.5], [5, lower + 12, 5.5]])
}

function gallop(phase) {
    const beat = 2 * Math.PI * phase
    const [lift, pitch, nod, wave] = [3 * Math.sin(beat + 0.6), 0.05 * Math.sin(beat), 2 * Math.sin(beat - 0.5), 6 * Math.sin(beat)]
    // The body rocks, and everything on it.
    const rock = ([x, y]) => [x, y + lift + x * pitch]
    const head = ([x, y]) => rock(x > 20 && y < -60 ? [x + nod * 0.8, y + nod] : [x, y])
    return {
        farHind: hindLeg(phase + 0.12, rock([-31, -46])),
        farFront: frontLeg(phase + 0.62, rock([25, -47])),
        tail: bones(rock([-42, -58]), 5, [[12, -62 + wave, 8], [14, -48 + 2 * wave, 8], [12, -32 + 3 * wave, 2]]),
        nearHind: hindLeg(phase, rock([-34, -46])),
        nearFront: frontLeg(phase + 0.5, rock([22, -47])),
        body: BODY.map(head),
        mane: MANE.map(head),
    }
}

/** @type {import("../actors/actor.js").Kind} */
const horse = {
    limbs: [{ name: "farHind", shade: 0.6 }, { name: "farFront", shade: 0.6 }, { name: "tail", shade: 0.35 }, { name: "nearHind" }, { name: "nearFront" }, { name: "body" }, { name: "mane", shade: 0.35 }],
    size: [1.5, 2],
    colors: ["#7a4a26", "#4a3222", "#b08a5e"],
    animations: { gallop: { frames: gallop, duration: [0.46, 0.54] } },
    states: { gallop: { animation: "gallop", speed: [380, 460], lasts: [1, 2], next: ["gallop"] } },
}

module.exports = horse
