// Races along the lower edge: horses with jockeys, or greyhounds behind a lure. Nobody knows who wins, as
// each one gets faster and slower on its way.

"use strict"

const { many, between } = require("../shapes.js")
const { worldOn } = require("../scene.js")
const { crossing } = require("../actors/crossing.js")
const { racehorse, greyhound, lure } = require("../kinds/racers.js")

const RUNNERS = 6
// From one lane to the next
const LANE = 13

/**
 * @param {(number: number) => import("../actors/actor.js").Kind} runner
 * @param {{ spread: number, ahead?: import("../actors/actor.js").Kind }} race `spread` is how far apart they may be at the start, and `ahead` runs in front of all
 * @returns {import("../effects.js").Effect}
 */
const race = (runner, { spread, ahead }) => (size, random) => {
    const { w, h } = worldOn(size)
    const facing = random() < 0.5 ? 1 : -1
    const start = (behind, lane) => ({ x: facing > 0 ? -behind : w + behind, y: h - 10 - LANE * lane, facing: /** @type {1 | -1} */ (facing) })
    // The one in the lane that is furthest away is drawn first.
    const runners = many(RUNNERS, (index) => crossing(runner(index + 1), start((ahead ? 420 : 170) + between(random, 0, spread), RUNNERS - 1 - index), random))
    return { actors: ahead ? [crossing(ahead, start(170, RUNNERS), random), ...runners] : runners }
}

module.exports = { horserace: race(racehorse, { spread: 460 }), dograce: race(greyhound, { spread: 340, ahead: lure }) }
