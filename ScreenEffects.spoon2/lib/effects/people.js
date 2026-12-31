// Some people walk along the lower edge, and wave.

"use strict"

const { many, between } = require("../shapes.js")
const { worldOn } = require("../scene.js")
const { crossing } = require("../actors/crossing.js")
const { human, bodyOf } = require("../kinds/human/human.js")

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ style?: string }} options
 * @returns {import("../scene.js").Cast}
 */
function people(size, random, { style }) {
    const { w, h } = worldOn(size)
    const facing = random() < 0.5 ? 1 : -1
    let behind = 160
    const actors = many(5 + Math.floor(random() * 5), () => {
        const body = bodyOf(random, style)
        const kind = human(random, { body, waves: random() < 0.7, speed: [150, 185] })
        const actor = crossing(kind, { x: facing > 0 ? -behind : w + behind, y: h - 8, facing }, random)
        behind += between(random, 70, 170)
        return actor
    })
    return { actors }
}

module.exports = people
