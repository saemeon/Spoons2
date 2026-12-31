// What a human does with the whole body. Each is a gesture (see arms.js) for bodies of all looks. A
// round of a dance begins and ends upright, so that any of them can follow another.

"use strict"

/** @typedef {import("./arms.js").Gesture} Gesture */

const turn = (phase) => 2 * Math.PI * phase
const mix = (from, to, share) => from + (to - from) * share
/** From 0 to 1 and back in one round. */
const swell = (phase) => 0.5 - 0.5 * Math.cos(turn(phase))

const FLAT = 84

/** A leg whose knee bends, from 0 to 1. @returns {import("./arms.js").Leg} */
const bent = (share) => [38 * share, -34 * share, FLAT]

/** @type {Gesture} */
const run = (phase) => {
    const leg = (at) => {
        const upper = 12 + 46 * Math.cos(turn(at))
        // The heel goes up behind while the leg comes back to the front.
        const lower = upper - 14 - 88 * Math.max(0, -Math.sin(turn(at) - 0.35))
        return /** @type {import("./arms.js").Leg} */ ([upper, lower, lower + 78])
    }
    const swing = 48 * Math.cos(turn(phase))
    return {
        far: [swing, swing + 82], near: [-swing, -swing + 82],
        legs: { far: leg(phase + 0.5), near: leg(phase) },
        // In the air when the legs are far apart, twice in a double step
        lift: 7 * Math.max(0, Math.cos(2 * turn(phase))), lean: 9,
    }
}

/** One arm points up and the other one down, and then the other way round. @type {Gesture} */
const disco = (phase) => {
    const up = swell(phase)
    const knees = bent(Math.abs(Math.sin(turn(phase))))
    return {
        far: [mix(145, -25, up), mix(160, 20, up)], near: [mix(-25, 145, up), mix(20, 160, up)],
        legs: { far: knees, near: knees }, lean: mix(-5, 5, up),
    }
}

/** Kicks with one leg and then with the other, with the hands on the hips. @type {Gesture} */
const kick = (phase) => {
    const high = Math.sin(turn(phase))
    /** @returns {import("./arms.js").Leg} */
    const leg = (share) => [92 * share, 84 * share, FLAT + 40 * share]
    return {
        far: [-42, 58], near: [-46, 54],
        legs: { far: leg(Math.max(0, -high)), near: leg(Math.max(0, high)) }, lift: 4 * high ** 2, lean: -7 * high ** 2,
    }
}

/** Turns around on one foot, with the arms over the head. @type {Gesture} */
const spin = (phase) => {
    const share = Math.min(1, 3 * swell(phase))
    return {
        far: [mix(5, 160, share), mix(14, 195, share)], near: [mix(-3, 155, share), mix(10, 190, share)],
        legs: { far: [0, 0, FLAT], near: [58 * share, -62 * share, mix(FLAT, 10, share)] }, turn: Math.cos(turn(phase)),
    }
}

/** Goes down on the knees and jumps up, with arms and legs wide. @type {Gesture} */
const jump = (phase) => {
    const down = phase < 0.3 ? Math.sin(Math.PI * phase / 0.3) : phase > 0.85 ? 0.5 * Math.sin(Math.PI * (phase - 0.85) / 0.15) : 0
    const high = phase > 0.3 && phase < 0.85 ? Math.sin(Math.PI * (phase - 0.3) / 0.55) : 0
    const [knee, shin] = bent(down)
    return {
        far: [mix(5 - 40 * down, 125, high), mix(14 - 30 * down, 140, high)], near: [mix(-3 - 40 * down, 165, high), mix(10 - 30 * down, 175, high)],
        legs: { far: [knee - 42 * high, shin - 62 * high, FLAT - 70 * high], near: [knee + 44 * high, shin + 22 * high, FLAT - 10 * high] },
        lift: 34 * high,
    }
}

module.exports = { run, disco, kick, spin, jump }
