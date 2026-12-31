// A beaver crosses the lower edge, and stops on its way.

"use strict"

const { act, sizeOn } = require("../world/world.js")
const { create } = require("../world/animal.js")
const { walk, OUT } = require("../world/walk.js")
const creature = require("../creatures/beaver.js")

/**
 * @param {{ w: number, h: number }} screen
 * @param {() => number} random
 */
function beaver(screen, random) {
    const { w, h } = sizeOn(screen)
    const facing = random() < 0.5 ? 1 : -1
    const one = create(creature, { x: facing > 0 ? -OUT : w + OUT, y: h - 6, facing }, random)
    return act([one], walk({ w, h }), screen.w / w, random)
}

module.exports = beaver
