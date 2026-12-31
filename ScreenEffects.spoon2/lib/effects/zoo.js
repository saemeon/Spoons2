// Animals cross the screen: all of a zoo, or many of one sort.

"use strict"

const { group } = require("../actors/group.js")
const { elephant, calf } = require("../kinds/elephant.js")
const rabbit = require("../kinds/rabbit.js")
const penguin = require("../kinds/penguin.js")
const fish = require("../kinds/fish.js")

/**
 * How many come when they are alone, and how many among others. Those that are listed first are drawn
 * first, so they walk behind the others.
 * @type {Record<string, import("../actors/group.js").Row & { alone: number, among: number }>}
 */
const ANIMALS = {
    elephant: { kinds: [elephant, calf], alone: 4, among: 2, first: 260, gap: [270, 330], above: 26 },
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
    const rows = Object.entries(ANIMALS).filter(([name]) => type === undefined || type === name)
    return { actors: group(size, random, rows.map(([, { alone, among, ...row }]) => ({ ...row, count: type ? alone : among }))) }
}

module.exports = zoo
