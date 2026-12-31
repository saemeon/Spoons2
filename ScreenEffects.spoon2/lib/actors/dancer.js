// Someone who comes to a place, dances there for as long as all others, and leaves. All who are made
// for the same tempo and begin together are in step.

"use strict"

const { beatOf, untilBeat, COME, DANCE } = require("../beat.js")
const { crossing } = require("./crossing.js")

const SPEED = 330
// The world goes on in ticks, and shows each one a little later. So much earlier the dance begins, to
// be seen on the beat.
const EARLY = 0.1

/** @typedef {import("../kinds/human/human.js").Does} Does */

/**
 * `x` is where they dance. `make` gives the kind for what they do: `moving` on the way, and `dancing`,
 * with the number of beats that one round of it takes. With `turns`, they go back to where they came
 * from.
 * @param {() => number} random
 * @param {{ x: number, y: number, facing: 1 | -1, bpm: number, turns?: boolean, make: (does: Record<string, Does>) => import("./actor.js").Kind,
 *     moving: Partial<Does>, dancing: Partial<Does> & { beats: number } }} options
 */
function dancer(random, { x, y, facing, bpm, turns = false, make, moving, dancing: { beats, ...dancing } }) {
    const beat = beatOf(bpm)
    const coming = untilBeat(COME, beat)
    const kind = make({
        come: { ...moving, speed: SPEED, lasts: coming - EARLY, next: ["dance"] },
        dance: { ...dancing, seconds: beats * beat, speed: 0, lasts: DANCE * beat, next: ["leave"] },
        leave: { ...moving, speed: SPEED, lasts: 60, next: ["leave"], turns },
    })
    return crossing(kind, { x: x - facing * SPEED * coming, y, facing }, random)
}

module.exports = { dancer }
