// The arms of a human: how they are drawn, and what they do when they hold nothing. Gestures that need
// the legs too are in moves.js.

"use strict"

const { bones, end } = require("../../sprites/outline.js")

/**
 * Where an arm goes: the upper and the lower arm, as angles. 0 hangs down, 90 points ahead and 180
 * up.
 * @typedef {[number, number]} Arm
 *
 * A leg in the same way, and its foot, which is flat at 84 and points down at less.
 * @typedef {[number, number, number]} Leg
 *
 * The far and the near arm at a phase of a double step. `crouch` is how far one goes down on the
 * knees, from 0 to 1. A gesture that has its own `legs` stands on the lower one, or is `lift` above
 * the ground. `lean` is how many degrees the body leans ahead, and `turn` goes from 1 to -1 and back
 * for one who turns around.
 * @typedef {{ far: Arm, near: Arm, crouch?: number, legs?: { far: Leg, near: Leg }, lift?: number, lean?: number, turn?: number }} Posture
 * @typedef {(phase: number) => Posture} Gesture
 */

const ARM = { upper: 14, lower: 18 }

const turn = (phase) => 2 * Math.PI * phase

/** The outline of an arm, and where its hand is. */
function arm(shoulder, [upper, lower], width = 6) {
    /** @type {[number, number, number][]} */
    const parts = [[ARM.upper, upper, width * 0.85], [ARM.lower, lower, width * 0.65]]
    return { outline: bones(shoulder, width, parts), hand: end(shoulder, parts) }
}

/** Arms that swing against the legs. */
const swing = (phase) => 28 * Math.cos(turn(phase))

/** @type {Gesture} */
const walk = (phase) => ({ far: [swing(phase), swing(phase) + 18], near: [-swing(phase), -swing(phase) + 18] })

/** @type {Gesture} */
const wave = (phase) => ({ far: walk(phase).far, near: [112, 160 + 28 * Math.sin(2 * turn(phase))] })

/** Both arms up, and down a little with each shout. @type {Gesture} */
const cheer = (phase) => ({ far: [150 + 10 * Math.sin(2 * turn(phase)), 172], near: [140 + 10 * Math.sin(2 * turn(phase)), 165] })

/** Winds up and throws, in one round. @type {Gesture} */
const toss = (phase) => {
    const angle = phase < 0.4 ? 200 + 60 * phase / 0.4 : 260 - 190 * Math.min(1, (phase - 0.4) / 0.25)
    return { far: [40, 70], near: [angle, angle + 20] }
}

/** Arms that hang. @type {Gesture} */
const rest = () => ({ far: [5, 14], near: [-3, 10] })

/** The near arm holds something before the body. @type {Gesture} */
const carry = (phase) => ({ far: walk(phase).far, near: [24 + 3 * Math.sin(2 * turn(phase)), 88] })

/** From a small angle to a larger one and back, in one round, with a stop there. */
const out = (phase, from, to) => from + (to - from) * Math.min(1, 1.6 * Math.sin(Math.PI * phase))

/** Holds the near arm out to someone, in one round. @type {Gesture} */
const reach = (phase) => ({ far: rest(phase).far, near: [out(phase, 24, 78), out(phase, 88, 92)] })

/** Goes down to the ground with the near hand and up again, in one round. @type {Gesture} */
const stoop = (phase) => ({ far: [out(phase, 5, 50), out(phase, 14, 100)], near: [24, out(phase, 88, 26)], crouch: out(phase, 0, 1) })

module.exports = { arm, walk, wave, cheer, toss, rest, carry, reach, stoop }
