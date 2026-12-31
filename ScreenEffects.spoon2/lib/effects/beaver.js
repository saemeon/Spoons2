// A beaver crosses the lower edge, and stops on its way.

"use strict"

const { group } = require("../actors/group.js")
const kind = require("../kinds/beaver.js")

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {import("../scene.js").Cast}
 */
const beaver = (size, random) => ({ actors: group(size, random, [{ kinds: [kind], first: 160, above: 6 }]) })

module.exports = beaver
