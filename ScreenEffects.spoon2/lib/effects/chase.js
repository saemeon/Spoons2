// A dog runs after a cat, along the lower edge.

"use strict"

const { between } = require("../shapes.js")
const { worldOn } = require("../scene.js")
const { crossing } = require("../actors/crossing.js")
const { pet } = require("../kinds/pets.js")

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {import("../scene.js").Cast}
 */
function chase(size, random) {
    const { w, h } = worldOn(size)
    const facing = random() < 0.5 ? 1 : -1
    /** @returns {{ x: number, y: number, facing: 1 | -1 }} */
    const at = (behind) => ({ x: facing > 0 ? -behind : w + behind, y: h - 8, facing })
    const cat = crossing(pet("cat", 84, [330, 430]), at(160), random)
    const dog = crossing(pet("dog", 84, [340, 440]), at(160 + between(random, 220, 320)), random)
    return { actors: [dog, cat] }
}

module.exports = chase
