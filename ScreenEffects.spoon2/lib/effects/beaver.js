// A beaver crosses the lower edge, and stops on its way.

"use strict"

const { worldOn } = require("../scene.js")
const { crossing } = require("../actors/crossing.js")
const kind = require("../kinds/beaver.js")

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {import("../scene.js").Cast}
 */
function beaver(size, random) {
    const { w, h } = worldOn(size)
    const facing = random() < 0.5 ? 1 : -1
    return { actors: [crossing(kind, { x: facing > 0 ? -160 : w + 160, y: h - 6, facing }, random)] }
}

module.exports = beaver
