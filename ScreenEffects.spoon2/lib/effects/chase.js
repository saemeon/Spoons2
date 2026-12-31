// A dog runs after a cat, along the lower edge. Each time it comes near, the cat gets faster.

"use strict"

const { group } = require("../actors/group.js")
const { Meeting } = require("../actors/meeting.js")
const { pet } = require("../kinds/pets.js")

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {import("../scene.js").Cast}
 */
function chase(size, random) {
    const [dog, cat] = group(size, random, [
        { kinds: [pet("dog", 84, [430, 470])], first: [380, 480], above: 8 },
        { kinds: [pet("cat", 84, [330, 370])], first: 160, above: 8 },
    ])
    return { actors: [dog, cat], others: [new Meeting([dog], [cat], { message: "caught", within: 130 })] }
}

module.exports = chase
