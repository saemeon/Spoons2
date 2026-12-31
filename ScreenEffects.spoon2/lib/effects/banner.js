// A text crosses the screen: people carry it, a sign for each letter or a long cloth, or a plane
// pulls it. It reads from the left, whichever way it goes.

"use strict"

const { between, signs } = require("../shapes.js")
const { worldOn } = require("../scene.js")
const { crossing } = require("../actors/crossing.js")
const { person, SIGN } = require("../kinds/person.js")
const { cloth, lengthFor } = require("../kinds/cloth.js")
const { plane, ROPE } = require("../kinds/plane.js")

const WALK = 165        // the speed of people
const FLIGHT = 230      // the speed of a plane
const SPACING = 96      // from one sign to the next
const PERSON = 1.35     // the size of a person
const PLANE = 1.3
const LONGEST = 60      // signs in a text
const START = 160       // so far out it begins

/**
 * Each type gives the actors around 0, going right (1) or left (-1), and how far they reach to
 * each side of it.
 * @type {Record<string, (text: string, facing: 1 | -1, ground: number, sky: number) => { half: number, actors: { kind: import("../actors/actor.js").Kind, x: number, y: number }[] }>}
 */
const TYPES = {
    signs(text, facing, ground) {
        const letters = signs(text)
        const place = (index) => (index - (letters.length - 1) / 2) * SPACING
        const actors = letters.flatMap((letter, index) => letter.trim() ? [{ kind: person(WALK, letter), x: place(index), y: ground }] : [])
        return { half: letters.length * SPACING / 2, actors }
    },
    cloth(text, facing, ground) {
        const length = lengthFor(signs(text).length)
        const half = length * PERSON / 2
        // The poles, not the people, are at the ends of the cloth.
        const holder = (side) => ({ kind: person(WALK), x: side * half - facing * SIGN.x * PERSON, y: ground })
        return { half, actors: [{ kind: cloth(WALK, text, length, PERSON), x: 0, y: ground + SIGN.y * PERSON }, holder(-1), holder(1)] }
    },
    plane(text, facing, ground, sky) {
        const length = lengthFor(signs(text).length) * PLANE
        const half = (length + ROPE * PLANE) / 2 + 40
        // The plane is ahead, the cloth behind it.
        const nose = facing * (half - 70)
        return { half, actors: [
            { kind: cloth(FLIGHT, text, length / PLANE, PLANE), x: nose - facing * (ROPE * PLANE + length / 2), y: sky },
            { kind: plane(FLIGHT, PLANE), x: nose, y: sky },
        ] }
    },
}

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ text: string, type?: string }} options
 * @returns {import("../scene.js").Cast}
 */
function banner(size, random, { text, type = "signs" }) {
    if (!Object.hasOwn(TYPES, type)) throw new Error(`ScreenEffects: there is no banner "${type}", only ${Object.keys(TYPES).join(", ")}`)
    const line = text.trim().replace(/\s+/g, " ")
    if (signs(line).length > LONGEST) throw new Error(`ScreenEffects: a banner has at most ${LONGEST} letters`)
    if (!line) return {}

    const { w, h } = worldOn(size)
    const facing = random() < 0.5 ? 1 : -1
    const { half, actors } = TYPES[type](line, facing, h - 8, h * between(random, 0.15, 0.4))
    const middle = facing > 0 ? -START - half : w + START + half
    return { actors: actors.map(({ kind, x, y }) => crossing(kind, { x: middle + x, y, facing }, random)) }
}

module.exports = banner
