// A small world of animals that goes on in ticks. At each one, every animal decides how to move,
// and the canvas blends from what is drawn to what is new. It does not touch `hs`.

"use strict"

const animals = require("./animal.js")
const views = require("./views.js")
const { smooth } = require("./outline.js")

/**
 * What holds animals together. `update` is called once for each tick, `steer` gives how one of
 * them changes its speed, in points per second, per second, and `over` says when all are gone.
 * @typedef {import("./animal.js").Animal} Animal
 * @typedef {{ update: (all: Animal[], now: number) => void, steer: (animal: Animal, all: Animal[]) => { x: number, y: number }, over: (all: Animal[]) => boolean }} Group
 */

const TICK = 1 / 15
// A blend takes a little longer than a tick, so that nothing stands still when a tick is late.
const BLEND = 1.3 * TICK
// A longer pause of the computer does not make the animals jump.
const LONGEST = 0.2
// It ends then in any case.
const LIMIT = 60
// The width that all lengths are for. On a larger screen the animals are larger, not slower.
const WIDTH = 1800

/** The size of the world on a screen of a size. */
function sizeOn({ w, h }) {
    return { w: WIDTH, h: WIDTH * h / w }
}

/** A colour made darker: 1 leaves it, 0 is black. */
function shaded(hex, share) {
    const channel = (from) => Math.round(parseInt(hex.slice(from, from + 2), 16) * share).toString(16).padStart(2, "0")
    return `#${channel(1)}${channel(3)}${channel(5)}`
}

/**
 * The matrix that puts an animal at its place, looking along its way.
 * @param {Animal} animal
 * @param {number} scale Points on the screen for one point of the world
 */
function placed({ creature, x, y, vx, vy, size, facing }, scale) {
    const tilt = creature.tilts ? facing * Math.atan2(vy, Math.abs(vx)) * 0.7 : 0
    const [cos, sin] = [Math.cos(tilt) * size * scale, Math.sin(tilt) * size * scale]
    return { m11: cos * facing, m12: sin * facing, m21: -sin, m22: cos, tX: x * scale, tY: y * scale }
}

/**
 * Moves an animal on by some seconds.
 * @param {Animal} animal
 * @param {{ x: number, y: number }} change
 * @param {number} seconds
 */
function move(animal, change, seconds) {
    animal.vx += change.x * seconds
    animal.vy += change.y * seconds
    // None is much faster than it wants to be.
    const speed = Math.hypot(animal.vx, animal.vy)
    const most = Math.max(1.4 * animal.speed, speed * (1 - 3 * seconds))
    if (speed > most) {
        animal.vx *= most / speed
        animal.vy *= most / speed
    }
    animal.x += animal.vx * seconds
    animal.y += animal.vy * seconds
    // It turns only when it clearly flies the other way.
    if (animal.creature.tilts && Math.abs(animal.vx) > 40) animal.facing = animal.vx > 0 ? 1 : -1
}

/**
 * An act in which animals live until all are gone.
 * @param {Animal[]} all
 * @param {Group} group
 * @param {number} scale
 * @param {() => number} random
 * @returns {import("../player.js").Act}
 */
function act(all, group, scale, random) {
    const limbs = all.flatMap((animal) => animal.creature.limbs.map((limb) => ({ animal, limb, points: null })))

    /** What has changed of each limb since the last time. */
    function drawn() {
        const matrices = new Map(all.map((animal) => [animal, placed(animal, scale)]))
        const now = new Map(all.map((animal) => [animal, views.at(animal.creature.behaviours[animal.doing].views, animal.phase)]))
        return limbs.map((each) => {
            const points = now.get(each.animal)[each.limb.name]
            const same = points === each.points
            each.points = points
            return { transformation: matrices.get(each.animal), ...(same ? {} : { coordinates: smooth(points) }) }
        })
    }

    const elements = drawn().map((attributes, index) => {
        const { animal, limb } = limbs[index]
        return { type: "segments", action: "fill", closed: true, fillColor: limb.color ?? shaded(animal.color, limb.shade ?? 1), ...attributes }
    })
    let last = 0
    return {
        elements,
        next(now) {
            const seconds = Math.min(LONGEST, now - last)
            last = now
            group.update(all, now)
            const changes = all.map((animal) => group.steer(animal, all))
            all.forEach((animal, index) => {
                move(animal, changes[index], seconds)
                animals.act(animal, now, seconds, random)
            })
            if (now > LIMIT || group.over(all)) return { changes: [], again: null }
            return { changes: [{ seconds: BLEND, curve: "linear", attributes: new Map(drawn().entries()) }], again: now + TICK }
        },
    }
}

module.exports = { act, sizeOn, placed, move, LIMIT, WIDTH }
