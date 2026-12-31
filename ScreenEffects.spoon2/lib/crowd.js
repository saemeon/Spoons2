// The crowd before a stage: one sees only heads, shoulders and arms from behind, dark against the light.

"use strict"

const { many, between, choose } = require("./shapes.js")
const { worldOn } = require("./scene.js")
const { dancer } = require("./actors/dancer.js")
const { acting, bodyOf } = require("./kinds/human/human.js")
const { run } = require("./kinds/human/moves.js")
const { dance } = require("./kinds/human/dance.js")

const COUNT = 18
// So many times larger than those on the stage, as they are nearer
const NEARER = 1.35
const SHADOWS = ["#17121f", "#1f1829", "#120e18"]
const UPPER = ["farArm", "torso", "head", "hair", "nearArm"]

/** Only the upper body of someone, dark. @returns {ReturnType<typeof acting>} */
function shadow(kind) {
    return { ...kind, colors: SHADOWS, size: kind.size * NEARER, limbs: kind.limbs.filter(({ name }) => UPPER.includes(name)).map(({ name }) => ({ name })) }
}

/**
 * Each half comes from its side, looks to the middle, and goes back.
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ style?: string, bpm: number, moves: import("./kinds/human/dance.js").MoveName[] }} options Each one does one of the moves
 */
function crowd(size, random, { style, bpm, moves }) {
    const { w, h } = worldOn(size)
    return many(COUNT, (index) => {
        const x = w * (index + between(random, 0.2, 0.8)) / COUNT
        return dancer(random, {
            x, y: h + between(random, 85, 115), facing: x < w / 2 ? 1 : -1, bpm, turns: true,
            make: (does) => shadow(acting(random, { body: bodyOf(random, style, { isAdult: true }), does })),
            moving: { gesture: run }, dancing: dance([choose(random, moves)]),
        })
    })
}

module.exports = { crowd }
