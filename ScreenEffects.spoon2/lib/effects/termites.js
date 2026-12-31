// Termites come from the edges and eat holes into the screen. When they have left, the holes close.

"use strict"

const { many, between, color } = require("../shapes.js")
const { worldOn } = require("../scene.js")
const { Along, timetable } = require("../actors/along.js")
const { termite } = require("../kinds/insects.js")

const COUNT = 14
const MEALS = 4
const SPEED = 330
const CLOSES = 1.2

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {import("../scene.js").Cast}
 */
function termites(size, random) {
    const { w, h } = worldOn(size)
    const scale = size.w / w
    /** @type {{ x: number, y: number, at: number, seconds: number, wide: number }[]} */
    const holes = []
    const actors = many(COUNT, (index) => {
        const side = index % 2 ? -60 : w + 60
        // Each one eats its way over the screen, from one hole to the next beside it.
        let [x, y] = [w * (index % 2 ? between(random, 0.05, 0.4) : between(random, 0.6, 0.95)), h * (index + between(random, 0.1, 0.9)) / COUNT]
        /** @type {import("../actors/along.js").Place[]} */
        const way = [{ x: side, y: y + between(random, -80, 80) }]
        const meals = many(MEALS, () => {
            const meal = { x, y, wide: between(random, 34, 72), seconds: between(random, 1.3, 2) }
            way.push({ x, y, stays: meal.seconds, doing: "eat" })
            x += (index % 2 ? 1 : -1) * between(random, 60, 190)
            y = Math.max(40, Math.min(h - 40, y + between(random, -90, 90)))
            return meal
        })
        way.push({ x: random() < 0.5 ? side : w - side, y: y + between(random, -200, 200), speed: SPEED * 1.3 })
        const stops = timetable(way, { at: between(random, 0, 2), speed: SPEED, animation: "walk" })
        const eating = stops.filter(({ animation }) => animation === "eat")
        meals.forEach((meal, number) => holes.push({ ...meal, at: eating[number].at }))
        return new Along(termite, stops, random)
    })
    const end = Math.max(...actors.map(({ stops }) => stops.at(-1).at)) + 0.3

    // A hole has a bitten edge: a light one of wood around a dark one.
    const parts = [1, 0].flatMap((isEdge) => holes.map(({ x, y, at, seconds, wide }, number) => {
        const corners = many(24, (index) => {
            const angle = 2 * Math.PI * index / 24
            // Bites of different widths, which are the same for the two outlines of one hole
            const far = wide * (0.8 + 0.2 * Math.abs(Math.sin(2.5 * angle + number + 0.9 * Math.sin(angle + 3 * number))) + 0.08 * Math.sin(2 * angle + 5 * number)) + (isEdge ? 6 : 0)
            return { x: far * Math.cos(angle) * scale, y: far * Math.sin(angle) * scale }
        })
        const sized = (share) => ({ transformation: { m11: share, m12: 0, m21: 0, m22: share, tX: x * scale, tY: y * scale } })
        // Bite by bite
        const bites = 5
        return {
            element: { type: "segments", action: "fill", closed: true, coordinates: corners, fillColor: isEdge ? color("#a9753f", 1) : color("#120d0a", 1), ...sized(0.001) },
            steps: [
                ...many(bites, (index) => ({ at: at + seconds * index / bites, seconds: seconds / bites * 0.6, to: sized((index + 1) / bites) })),
                { at: end, seconds: CLOSES, to: sized(0.001) },
            ],
        }
    }))
    return { parts, actors }
}

module.exports = termites
