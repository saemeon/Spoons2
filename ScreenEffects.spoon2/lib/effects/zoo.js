// Animals cross the screen: all of a zoo, or many of one sort.

"use strict"

const { many, between, pick } = require("../shapes.js")
const { worldOn } = require("../scene.js")
const { crossing } = require("../actors/crossing.js")
const { elephant, calf } = require("../kinds/elephant.js")
const rabbit = require("../kinds/rabbit.js")
const penguin = require("../kinds/penguin.js")
const fish = require("../kinds/fish.js")

/**
 * How many come when they are alone, how many among others, how far each is behind the one before,
 * and where: so far above the lower edge, or at a share of the height. Those that are listed first
 * are drawn first, so they walk behind the others.
 * @type {Record<string, { kinds: import("../actors/actor.js").Kind[], alone: number, among: number, gap: [number, number], above?: number, height?: [number, number] }>}
 */
const ANIMALS = {
    elephant: { kinds: [elephant, calf], alone: 4, among: 2, gap: [270, 330], above: 26 },
    fish: { kinds: [fish], alone: 14, among: 5, gap: [50, 150], height: [0.25, 0.75] },
    penguin: { kinds: [penguin], alone: 7, among: 3, gap: [80, 130], above: 14 },
    rabbit: { kinds: [rabbit], alone: 5, among: 2, gap: [110, 220], above: 6 },
}

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ type?: string }} options
 * @returns {import("../scene.js").Cast}
 */
function zoo(size, random, { type }) {
    if (type !== undefined && !Object.hasOwn(ANIMALS, type)) {
        throw new Error(`ScreenEffects: there is no animal "${type}" in the zoo, only ${Object.keys(ANIMALS).join(", ")}`)
    }
    const { w, h } = worldOn(size)
    const facing = random() < 0.5 ? 1 : -1
    const actors = Object.entries(ANIMALS).flatMap(([name, { kinds, alone, among, gap, above, height }]) => {
        if (type !== undefined && type !== name) return []
        let behind = 0
        return many(type ? alone : among, (index) => {
            const kind = kinds[index % kinds.length]
            behind += index ? between(random, ...gap) : (kind.reach ?? 170)
            return crossing(kind, { x: facing > 0 ? -behind : w + behind, y: height ? h * pick(random, height) : h - above, facing }, random)
        })
    })
    return { actors }
}

module.exports = zoo
