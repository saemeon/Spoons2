// Animals cross the screen: all of a zoo, or many of one sort.

"use strict"

const { group } = require("../actors/group.js")
const { elephant, calf } = require("../kinds/elephant.js")
const giraffe = require("../kinds/giraffe.js")
const lion = require("../kinds/lion.js")
const kangaroo = require("../kinds/kangaroo.js")
const crocodile = require("../kinds/crocodile.js")
const rabbit = require("../kinds/rabbit.js")
const penguin = require("../kinds/penguin.js")
const fish = require("../kinds/fish.js")

/**
 * How many come when they are alone, and how many among others. Those that are listed first are drawn
 * first, so they walk behind the others. `later` is how much further away one starts among others, so
 * that the slow ones do not walk in one heap.
 * @type {Record<string, import("../actors/group.js").Row & { alone: number, among: number, first?: number, later?: number }>}
 */
const ANIMALS = {
    giraffe: { kinds: [giraffe], alone: 4, among: 1, later: 750, first: 250, gap: [260, 330], above: 34 },
    elephant: { kinds: [elephant, calf], alone: 4, among: 2, first: 260, gap: [270, 330], above: 26 },
    lion: { kinds: [lion], alone: 4, among: 1, later: 500, first: 230, gap: [240, 310], above: 22 },
    kangaroo: { kinds: [kangaroo], alone: 5, among: 2, first: 200, gap: [190, 280], above: 18 },
    fish: { kinds: [fish], alone: 14, among: 5, gap: [50, 150], height: [0.25, 0.75] },
    penguin: { kinds: [penguin], alone: 7, among: 3, gap: [80, 130], above: 14 },
    crocodile: { kinds: [crocodile], alone: 4, among: 1, first: 300, gap: [330, 400], above: 8 },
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
    const rows = Object.entries(ANIMALS).filter(([name]) => type === undefined || type === name)
    return { actors: group(size, random, rows.map(([, { alone, among, later = 0, first = 170, ...row }]) => ({ ...row, first: type ? first : first + later, count: type ? alone : among }))) }
}

module.exports = zoo
