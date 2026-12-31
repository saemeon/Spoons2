// An actor that goes straight across the screen, at the speed of what it does.

"use strict"

const { Vector, SeekBehavior } = require("../engine/index.js")
const { Actor } = require("./actor.js")

const FAR = 100000

/**
 * @param {import("./actor.js").Kind} kind
 * @param {{ x: number, y: number, facing: 1 | -1 }} start
 * @param {() => number} random
 */
function crossing(kind, { x, y, facing }, random) {
    const actor = new Actor(kind, { x, y, facing, target: new Vector(facing * FAR, y) }, random)
    const seek = new SeekBehavior(actor.target)
    seek.weight = 5
    actor.steering.add(seek)
    return actor
}

module.exports = { crossing }
