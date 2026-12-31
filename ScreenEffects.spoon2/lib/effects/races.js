// Races along the lower edge: horses with jockeys, or greyhounds behind a lure. Nobody knows who wins, as
// each one gets faster and slower on its way.

"use strict"

const { many } = require("../shapes.js")
const { group } = require("../actors/group.js")
const { racehorse, greyhound, lure } = require("../kinds/racers.js")

/**
 * Six in lanes, each with its number. The one in the lane that is furthest away is drawn first.
 * @param {(number: number) => import("../actors/actor.js").Kind} runner
 * @param {[number, number]} first How far from the edge they start
 * @returns {import("../actors/group.js").Row[]}
 */
const lanes = (runner, first) => many(6, (index) => ({ kinds: [runner(index + 1)], first, above: 75 - 13 * index }))

/** @type {import("../effects.js").Effect} */
const horserace = (size, random) => ({ actors: group(size, random, lanes(racehorse, [170, 630])) })

/** @type {import("../effects.js").Effect} */
const dograce = (size, random) => ({ actors: group(size, random, [{ kinds: [lure], above: 88 }, ...lanes(greyhound, [420, 760])]) })

module.exports = { horserace, dograce }
