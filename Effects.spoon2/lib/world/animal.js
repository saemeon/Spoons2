// One animal of a kind: its size, its colour, and what it does now.

"use strict"

const { between } = require("../shapes.js")

/**
 * A number, or `[low, high]` for a random one each time.
 * @typedef {number | [number, number]} Range
 *
 * What an animal can do. `cycle` is how many seconds one round of its views takes, `speed` how
 * fast it wants to go, and `lasts` after how many seconds it does something else. That is one of
 * `then`; a name that is in it twice is twice as likely.
 * @typedef {{ views: import("./views.js").Views, cycle: Range, speed: Range, lasts: Range, then: string[] }} Behaviour
 *
 * A limb is filled with the colour of the animal, made darker by `shade` (0 is black), or with
 * its own `color`. The first limb is drawn first.
 * @typedef {{ name: string, shade?: number, color?: string }} Limb
 *
 * Lengths are for a screen of 1,800 points across. An animal is drawn around 0, 0 and looks to
 * the right. One that `tilts` points its nose up when it climbs. It begins with the first
 * behaviour.
 * @typedef {{ limbs: Limb[], size: Range, colors: string[], tilts: boolean, behaviours: Record<string, Behaviour> }} Creature
 *
 * @typedef {{ creature: Creature, x: number, y: number, vx: number, vy: number, size: number, color: string, facing: 1 | -1, doing: string, phase: number, cycle: number, speed: number, until: number }} Animal
 */

/** @returns {number} */
const pick = (random, range) => Array.isArray(range) ? between(random, range[0], range[1]) : range
const choose = (random, list) => list[Math.min(list.length - 1, Math.floor(random() * list.length))]

/**
 * @param {Creature} creature
 * @param {{ x: number, y: number, facing: 1 | -1 }} start
 * @param {() => number} random
 * @returns {Animal}
 */
function create(creature, { x, y, facing }, random) {
    const animal = {
        creature, x, y, facing, vx: 0, vy: 0,
        size: pick(random, creature.size), color: choose(random, creature.colors),
        doing: "", phase: 0, cycle: 1, speed: 0, until: 0,
    }
    begin(animal, Object.keys(creature.behaviours)[0], 0, random)
    // Not all in step
    animal.phase = random()
    animal.vx = facing * animal.speed
    return animal
}

/** Lets an animal begin a behaviour. One that goes on does not start its views again. */
function begin(animal, name, now, random) {
    const { cycle, speed, lasts } = animal.creature.behaviours[name]
    if (name !== animal.doing) animal.phase = 0
    animal.doing = name
    animal.cycle = pick(random, cycle)
    animal.speed = pick(random, speed)
    animal.until = now + pick(random, lasts)
}

/**
 * Moves the views on, and lets the animal do something else when it is time.
 * @param {Animal} animal
 * @param {number} now
 * @param {number} seconds Since the last time
 * @param {() => number} random
 */
function act(animal, now, seconds, random) {
    animal.phase = (animal.phase + seconds / animal.cycle) % 1
    if (now >= animal.until) begin(animal, choose(random, animal.creature.behaviours[animal.doing].then), now, random)
}

module.exports = { create, act, begin }
