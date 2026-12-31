// Toasters and toast fly over the screen, from an upper corner down to the other side.

"use strict"

const { many, between } = require("../shapes.js")
const { worldOn } = require("../scene.js")
const { Along, timetable } = require("../actors/along.js")
const { toaster, toast } = require("../kinds/toaster.js")

const COUNT = 16
const SLOPE = 0.42

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {import("../scene.js").Cast}
 */
function toasters(size, random) {
    const { w, h } = worldOn(size)
    const facing = random() < 0.5 ? 1 : -1
    // Each has its own lane, so they do not fly into each other, and the lanes come in no order.
    const lanes = many(COUNT, (index) => index * 7 % COUNT)
    return { actors: lanes.map((lane, index) => {
        const y = -w * SLOPE + (h + w * SLOPE) * (lane + between(random, 0.2, 0.8)) / COUNT
        const way = [{ x: -130, y }, { x: w + 130, y: y + (w + 260) * SLOPE }].map((place) => facing > 0 ? place : { x: w - place.x, y: place.y })
        return new Along(index % 5 < 3 ? toaster : toast, timetable(way, { at: index * 0.45, speed: between(random, 260, 380), animation: "fly" }), random)
    }) }
}

module.exports = toasters
