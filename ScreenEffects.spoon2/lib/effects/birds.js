// A flock flies in from one side, turns a few times, and leaves.

"use strict"

const { many, between } = require("../shapes.js")
const { act, sizeOn } = require("../world/world.js")
const { create } = require("../world/animal.js")
const { flock } = require("../world/flock.js")
const bird = require("../creatures/bird.js")

/**
 * @param {{ w: number, h: number }} screen
 * @param {() => number} random
 */
function birds(screen, random) {
    const { w, h } = sizeOn(screen)
    const heading = random() < 0.5 ? 1 : -1
    const height = h * between(random, 0.2, 0.6)
    const all = many(Math.floor(between(random, 25, 40)), () => {
        const [x, y] = [between(random, -400, -60), height + between(random, -130, 130)]
        return create(bird, { x: heading > 0 ? x : w - x, y, facing: heading }, random)
    })
    return act(all, flock({ w, h }, random, heading), screen.w / w, random)
}

module.exports = birds
