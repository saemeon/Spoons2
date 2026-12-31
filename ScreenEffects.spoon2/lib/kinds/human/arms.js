// The arms of a human: how they are drawn, and what they do when they hold nothing.

"use strict"

const { bones, end } = require("../../sprites/outline.js")

/**
 * Where an arm goes: the upper and the lower arm, as angles. 0 hangs down, 90 points ahead and 180
 * up.
 * @typedef {[number, number]} Arm
 *
 * The far and the near arm at a phase of a double step.
 * @typedef {(phase: number) => { far: Arm, near: Arm }} Gesture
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

module.exports = { arm, walk, wave }
