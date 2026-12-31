// Ants walk over the screen one behind the other, some with a piece of a leaf, and ladybirds walk where they
// like. Those run away from the mouse.

"use strict"

const { Vector, FleeBehavior } = require("../engine/index.js")
const { many, between } = require("../shapes.js")
const { worldOn } = require("../scene.js")
const { Along, timetable } = require("../actors/along.js")
const { crossing } = require("../actors/crossing.js")
const { antOf, ladybird } = require("../kinds/insects.js")

const ANTS = 26
const LADYBIRDS = 5
const SHY = 160

/** @type {import("../actors/actor.js").Kind} */
const walking = { ...ladybird, reach: 60, states: { walk: { animation: "walk", speed: [90, 230], lasts: [0.8, 2.5], next: ["walk"] } } }

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {import("../scene.js").Cast}
 */
function insects(size, random) {
    const { w, h } = worldOn(size)
    const isRight = random() < 0.5
    // Their road goes up and down, and each keeps a little to one side of it.
    const middle = h * between(random, 0.35, 0.65)
    const waves = [[between(random, 90, 150), between(random, 1, 1.6), random()], [between(random, 25, 45), between(random, 3, 4.5), random()]]
    const height = (share) => middle + waves.reduce((sum, [high, count, from]) => sum + high * Math.sin(2 * Math.PI * (from + count * share)), 0)
    const ants = many(ANTS, (index) => {
        const off = between(random, -9, 9)
        const road = many(60, (step) => {
            const share = step / 59
            const x = -80 + share * (w + 160)
            return { x: isRight ? x : w - x, y: height(share) + off }
        })
        return new Along(antOf(index % 4 === 1 ? ["#5fae3d", "#7cc04b"][index % 8 === 1 ? 0 : 1] : undefined), timetable(road, { at: index * 0.36 + between(random, 0, 0.12), speed: 210, animation: "walk" }), random)
    })
    // Far away until the scene knows where the mouse is
    const pointer = new Vector(-1e6, -1e6)
    const ladybirds = many(LADYBIRDS, (index) => {
        const facing = index % 2 ? 1 : -1
        const x = -60 - between(random, 0, 300)
        const one = crossing(walking, { x: facing > 0 ? x : w - x, y: h * (index + between(random, 0.2, 0.8)) / LADYBIRDS, facing }, random)
        const flee = new FleeBehavior(pointer, SHY)
        flee.weight = 12
        one.steering.add(flee)
        // Not straight across, but somewhat up or down
        one.target.y += Math.sign(h / 2 - one.position.y) * between(random, 0, 0.25) * 100000
        return one
    })
    return { actors: [...ants, ...ladybirds], pointer }
}

module.exports = insects
