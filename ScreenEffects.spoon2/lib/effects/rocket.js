// A rocket comes up at the lower edge, fires, and takes off out of its smoke.

"use strict"

const { many, between, choose, around, color } = require("../shapes.js")
const { worldOn } = require("../scene.js")
const { Vector, SeekBehavior } = require("../engine/index.js")
const { Actor } = require("../actors/actor.js")
const { rocket: kind, TIMES, HEIGHT } = require("../kinds/rocket.js")
const { flown } = require("../flight.js")

const GROUND = 10
const PUFFS = 64
// Seconds from the first smoke to the last, and how long one can be seen
const SMOKES = 3
const LIFE = [2.2, 3.4]

/**
 * One puff of smoke: it rolls away along the ground, grows, and fades.
 * @param {{ x: number, y: number }} place Under the rocket
 * @param {number} scale
 * @param {number} index
 * @param {() => number} random
 * @returns {import("../timeline.js").Part}
 */
function puff({ x, y }, scale, index, random) {
    const at = TIMES.rise + TIMES.wait + SMOKES * index / PUFFS
    const life = between(random, LIFE[0], LIFE[1])
    const way = (index % 2 ? 1 : -1) * (30 + 400 * random() ** 1.6)
    const [up, size] = [between(random, 0, 90), between(random, 110, 210)]
    const tint = choose(random, ["#ffffff", "#f6f7f9", "#eceff3", "#e0e4ea"])
    const cloud = (share, grown, alpha) => ({
        frame: around({ x: x + way * share * scale, y: y - up * grown * scale }, size * (0.2 + 0.8 * grown) * scale),
        fillColor: color(tint, alpha),
    })
    return {
        element: { type: "oval", action: "fill", ...cloud(0, 0, 0) },
        steps: [
            { at, seconds: 0.12, curve: "linear", to: cloud(0.1, 0.1, 0.95) },
            { at: at + 0.12, seconds: life * 0.45, curve: "easeOut", to: cloud(flown(0.6), 0.7, 0.95) },
            { at: at + 0.12 + life * 0.45, seconds: life * 0.55, curve: "easeIn", to: cloud(1, 1, 0) },
        ],
    }
}

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {import("../scene.js").Cast}
 */
function rocket(size, random) {
    const { w, h } = worldOn(size)
    const scale = size.w / w
    const x = w * between(random, 0.25, 0.75)
    const actor = new Actor(kind, { x, y: h - GROUND + HEIGHT, facing: 1, target: new Vector(x, -100000) }, random)
    actor.steering.add(new SeekBehavior(actor.target))
    // An actor begins on its way to a side, and this one goes up.
    actor.velocity.copy(new Vector(0, -actor.speed))
    const place = { x: x * scale, y: size.h - GROUND * scale }
    return { parts: many(PUFFS, (index) => puff(place, scale, index, random)), actors: [actor] }
}

module.exports = rocket
