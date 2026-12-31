// Races along the lower edge: horses with jockeys, or greyhounds behind a lure. Nobody knows who wins, as
// each one gets faster and slower on its way. The first one at the finish gets the cup.

"use strict"

const { many } = require("../shapes.js")
const { worldOn } = require("../scene.js")
const { group } = require("../actors/group.js")
const { Finish } = require("../actors/finish.js")
const { Burst } = require("../actors/burst.js")
const { Prop } = require("../actors/prop.js")
const { finishOf, confetti } = require("../kinds/finish.js")
const { propOf } = require("../kinds/props.js")
const { racehorse, greyhound, lure } = require("../kinds/racers.js")

/**
 * Six in lanes, each with its number. The one in the lane that is furthest away is drawn first.
 * @param {(number: number) => import("../actors/actor.js").Kind} runner
 * @param {[number, number]} first How far from the edge they start
 * @returns {import("../actors/group.js").Row[]}
 */
const lanes = (runner, first) => many(6, (index) => ({ kinds: [runner(index + 1)], first, above: 75 - 13 * index }))

// Where the finish is, as a share of the way
const WAY = 0.72
const NOSE = 98
const CUP = { ...propOf("🏆"), size: 62, hold: /** @type {[number, number]} */ ([0, -16]) }

/**
 * @param {(number: number) => import("../actors/actor.js").Kind} runner
 * @param {[number, number]} first
 * @param {import("../actors/group.js").Row[]} [ahead] Who runs in front of all
 * @returns {import("../effects.js").Effect}
 */
const race = (runner, first, ahead = []) => (size, random) => {
    const { w, h } = worldOn(size)
    const all = group(size, random, [...ahead, ...lanes(runner, first)])
    const runners = all.slice(ahead.length)
    const { facing } = runners[0].sprite
    const burst = new Burst(confetti, facing, random)
    const finish = new Finish(finishOf(runners.length), { x: w * (facing > 0 ? WAY : 1 - WAY), y: h - 6, facing, nose: NOSE }, runners, burst, random)
    burst.position.copy(finish.position)
    return { actors: [finish, ...all, burst, new Prop(CUP, /** @type {any} */ (finish), random)] }
}

module.exports = { horserace: race(racehorse, [170, 630]), dograce: race(greyhound, [420, 760], [{ kinds: [lure], above: 88 }]) }
