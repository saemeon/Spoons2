// Some horses gallop along the lower edge.

"use strict"

const { many, between } = require("../shapes.js")
const { worldOn } = require("../scene.js")
const { crossing } = require("../actors/crossing.js")
const horse = require("../kinds/horse.js")

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {import("../scene.js").Cast}
 */
function horses(size, random) {
    const { w, h } = worldOn(size)
    const facing = random() < 0.5 ? 1 : -1
    const actors = many(3 + Math.floor(random() * 3), (index) => {
        const behind = 160 + index * between(random, 150, 280)
        return crossing(horse, { x: facing > 0 ? -behind : w + behind, y: h - 12, facing }, random)
    })
    return { actors }
}

module.exports = horses
