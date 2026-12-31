// Some people run in, dance in a row, all in step, and run on.

"use strict"

const { many } = require("../shapes.js")
const { worldOn } = require("../scene.js")
const { crossing } = require("../actors/crossing.js")
const { acting, bodyOf } = require("../kinds/human/human.js")
const moves = require("../kinds/human/moves.js")

const COUNT = 6
const APART = 165
const SPEED = 330

/** The dance: a move, how many seconds a round takes, and how many rounds. @type {[keyof typeof moves, number, number][]} */
const DANCE = [["disco", 1, 3], ["kick", 1, 3], ["spin", 0.9, 1], ["jump", 0.9, 3], ["disco", 1, 2], ["spin", 0.9, 2], ["jump", 0.9, 1]]

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ style?: string }} options
 * @returns {import("../scene.js").Cast}
 */
function dancers(size, random, { style }) {
    const { w, h } = worldOn(size)
    const facing = random() < 0.5 ? 1 : -1
    const half = (COUNT - 1) / 2 * APART
    // From out of sight until the middle of the row is in the middle of the screen
    const way = w / 2 + half + 170

    const running = { gesture: moves.run, speed: SPEED }
    /** @type {Record<string, import("../kinds/human/human.js").Does>} */
    const does = {
        come: { ...running, lasts: way / SPEED, next: ["dance0"] },
        ...Object.fromEntries(DANCE.map(([move, seconds, rounds], index) => [`dance${index}`, {
            gesture: moves[move], seconds, speed: 0, lasts: seconds * rounds, next: [index + 1 < DANCE.length ? `dance${index + 1}` : "leave"],
        }])),
        leave: { ...running, lasts: 60, next: ["leave"] },
    }
    return { actors: many(COUNT, (index) => {
        const kind = acting(random, { body: bodyOf(random, style), does })
        return crossing(kind, { x: w / 2 - facing * way + index * APART - half, y: h - 8, facing }, random)
    }) }
}

module.exports = dancers
