// A flock flies in from one side, turns a few times, and leaves. Geese and swans cross in formation.

"use strict"

const { Vector } = require("../engine/index.js")
const { many, between } = require("../shapes.js")
const { worldOn } = require("../scene.js")
const { Actor } = require("../actors/actor.js")
const { crossing } = require("../actors/crossing.js")
const { flock } = require("../actors/flock.js")
const { birdOf } = require("../kinds/bird.js")

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ style?: string }} options
 * @returns {import("../scene.js").Cast}
 */
function birds(size, random, { style }) {
    const bird = birdOf(style)
    const { w, h } = worldOn(size)
    const facing = random() < 0.5 ? 1 : -1
    const height = h * between(random, 0.2, 0.6)
    if (bird.place) {
        const { place } = bird
        return { actors: many(Math.floor(between(random, ...bird.count)), (index) => {
            const [behind, below] = place(index)
            const x = -200 - behind - between(random, 0, 14)
            return crossing(bird, { x: facing > 0 ? x : w - x, y: height + below + between(random, -8, 8), facing }, random)
        }) }
    }
    const target = new Vector()
    // Far away until the scene knows where the mouse is
    const pointer = new Vector(-1e6, -1e6)
    const actors = many(Math.floor(between(random, ...bird.count)), () => {
        const [x, y] = [between(random, -400, -60), height + between(random, -130, 130)]
        return new Actor(bird, { x: facing > 0 ? x : w - x, y, facing, target }, random)
    })

    // Some places in sight, and then one far away: mostly ahead, and sometimes back.
    const inSight = () => new Vector(w * between(random, 0.2, 0.8), h * between(random, 0.15, 0.7))
    const angle = between(random, -0.5, 0.5)
    const away = random() < 0.7 ? facing : -facing
    const exit = new Vector(w / 2 + away * 20 * w * Math.cos(angle), h / 2 - 20 * w * Math.abs(Math.sin(angle)))
    const route = flock(actors, target, [...many(2 + Math.floor(random() * 2), inSight), exit], pointer)
    return { actors, others: [route], pointer }
}

module.exports = birds
