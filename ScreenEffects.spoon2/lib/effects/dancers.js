// Some people run in, dance in a row, all in step, and run on.

"use strict"

const { many } = require("../shapes.js")
const { worldOn } = require("../scene.js")
const { DANCE } = require("../beat.js")
const { dancer } = require("../actors/dancer.js")
const { acting, bodyOf } = require("../kinds/human/human.js")
const { run } = require("../kinds/human/moves.js")
const { dance, anyMoves } = require("../kinds/human/dance.js")

const COUNT = 6
const APART = 165

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ style?: string, bpm: number }} options
 * @returns {import("../scene.js").Cast}
 */
function dancers(size, random, { style, bpm }) {
    const { w, h } = worldOn(size)
    const facing = random() < 0.5 ? 1 : -1
    const dancing = dance(anyMoves(random, DANCE))
    return { actors: many(COUNT, (index) => dancer(random, {
        x: w / 2 + (index - (COUNT - 1) / 2) * APART, y: h - 8, facing, bpm,
        make: (does) => acting(random, { body: bodyOf(random, style), does }), moving: { gesture: run }, dancing,
    })) }
}

module.exports = dancers
