// Some horses gallop along the lower edge.

"use strict"

const { many, between } = require("../shapes.js")
const { act, sizeOn } = require("../world/world.js")
const { create } = require("../world/animal.js")
const { walk, OUT } = require("../world/walk.js")
const horse = require("../creatures/horse.js")

/**
 * @param {{ w: number, h: number }} screen
 * @param {() => number} random
 */
function horses(screen, random) {
    const { w, h } = sizeOn(screen)
    const facing = random() < 0.5 ? 1 : -1
    const all = many(3 + Math.floor(random() * 3), (index) => {
        const behind = OUT + index * between(random, 150, 280)
        return create(horse, { x: facing > 0 ? -behind : w + behind, y: h - 12, facing }, random)
    })
    return act(all, walk({ w, h }), screen.w / w, random)
}

module.exports = horses
