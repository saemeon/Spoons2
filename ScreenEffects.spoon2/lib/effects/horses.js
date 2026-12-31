// Some horses gallop along the lower edge.

"use strict"

const { group } = require("../actors/group.js")
const horse = require("../kinds/horse.js")

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {import("../scene.js").Cast}
 */
const horses = (size, random) => ({ actors: group(size, random, [{ kinds: [horse], count: [3, 5], first: 160, gap: [150, 280], above: 12 }]) })

module.exports = horses
