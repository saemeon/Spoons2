// Some people run along the lower edge.

"use strict"

const { many, between } = require("../shapes.js")
const { worldOn } = require("../scene.js")
const { crossing } = require("../actors/crossing.js")
const { acting, bodyOf } = require("../kinds/human/human.js")
const { run } = require("../kinds/human/moves.js")

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ style?: string }} options
 * @returns {import("../scene.js").Cast}
 */
function runners(size, random, { style }) {
    const { w, h } = worldOn(size)
    const facing = random() < 0.5 ? 1 : -1
    let behind = 170
    return { actors: many(9, () => {
        const kind = acting(random, { body: bodyOf(random, style), does: { run: { gesture: run, speed: [300, 370], lasts: 60, next: ["run"] } } })
        const actor = crossing(kind, { x: facing > 0 ? -behind : w + behind, y: h - 8, facing }, random)
        behind += between(random, 60, 150)
        return actor
    }) }
}

module.exports = runners
