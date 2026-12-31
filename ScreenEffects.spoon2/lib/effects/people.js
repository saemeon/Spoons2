// Some people walk along the lower edge, and wave.

"use strict"

const { group } = require("../actors/group.js")
const { human, bodyOf } = require("../kinds/human/human.js")

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ style?: string }} options
 * @returns {import("../scene.js").Cast}
 */
function people(size, random, { style }) {
    const kinds = () => human(random, { body: bodyOf(random, style), waves: random() < 0.7, speed: [150, 185] })
    return { actors: group(size, random, [{ kinds, count: [5, 9], first: 160, gap: [70, 170], above: 8 }]) }
}

module.exports = people
