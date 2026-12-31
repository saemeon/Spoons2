// Some people run along the lower edge.

"use strict"

const { group } = require("../actors/group.js")
const { acting, bodyOf } = require("../kinds/human/human.js")
const { run } = require("../kinds/human/moves.js")

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ style?: string }} options
 * @returns {import("../scene.js").Cast}
 */
function runners(size, random, { style }) {
    const kinds = () => acting(random, { body: bodyOf(random, style), does: { run: { gesture: run, speed: [300, 370], lasts: 60, next: ["run"] } } })
    return { actors: group(size, random, [{ kinds, count: 9, gap: [60, 150], above: 8 }]) }
}

module.exports = runners
