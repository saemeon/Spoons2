// A text crosses the screen: people carry it, a sign for each letter, a long cloth or a string of
// flags, with a band
// in front of them, or a plane pulls it. It reads from the left, whichever way it goes.

"use strict"

const { between, signs } = require("../shapes.js")
const { worldOn } = require("../scene.js")
const { crossing } = require("../actors/crossing.js")
const { human, bodyOf, BODIES } = require("../kinds/human/human.js")
const { sign, clothPole, trumpet, trombone, drum, SIGN, HOLD } = require("../kinds/things.js")
const { bunting, lengthFor: stringFor } = require("../kinds/bunting.js")
const { paletteOf } = require("../kinds/palettes.js")
const { cloth, lengthFor } = require("../kinds/cloth.js")
const { plane, ROPE } = require("../kinds/plane.js")

const WALK = 165        // the speed of people
const FLIGHT = 230      // the speed of a plane
const SPACING = 96      // from one sign to the next
const BAND = 125        // from one musician to the next
const CLOTH = 1.35
const PLANE = 1.3
const TILT = 5          // degrees that a sign is turned, at most
const LONGEST = 60      // signs in a text
const START = 160       // so far out it begins

/**
 * Each type gives the actors around 0, going right (1) or left (-1), and how far they reach to
 * each side of it. Those that people carry can have a band.
 * @typedef {{ kind: import("../actors/actor.js").Kind, x: number, y: number }} Place
 * @type {Record<string, (text: string, places: { facing: 1 | -1, ground: number, sky: number }, random: () => number, palette: import("../kinds/palettes.js").Palette, style?: string) => { half: number, hasBand: boolean, actors: Place[] }>}
 */
const TYPES = {
    signs(text, { facing, ground }, random, palette, style) {
        const letters = signs(text)
        const place = (index) => (index - (letters.length - 1) / 2) * SPACING
        const made = (letter, index) => sign(letter, {
            ground: palette.grounds[index % palette.grounds.length], ink: palette.ink, rim: palette.trim, tilt: between(random, -TILT, TILT),
        })
        const actors = letters.flatMap((letter, index) => letter.trim() ? [holder(random, style, made(letter, index), place(index), facing, ground)] : [])
        return { half: letters.length * SPACING / 2, hasBand: true, actors }
    },
    cloth(text, { facing, ground }, random, palette, style) {
        const length = lengthFor(signs(text).length)
        const half = length * CLOTH / 2
        const ends = [-half, half].map((x) => holder(random, style, clothPole, x, facing, ground))
        return { half, hasBand: true, actors: [{ kind: cloth(WALK, text, length, CLOTH, palette), x: 0, y: ground - SIGN.height }, ...ends] }
    },
    bunting(text, { facing, ground }, random, palette, style) {
        const letters = signs(text)
        const half = stringFor(letters.length) / 2
        const ends = [-half, half].map((x) => holder(random, style, clothPole, x, facing, ground))
        // It hangs from the upper ends of the poles.
        return { half, hasBand: true, actors: [{ kind: bunting(WALK, letters, facing, palette), x: 0, y: ground - SIGN.height - 48 }, ...ends] }
    },
    plane(text, { facing, sky }, random, palette) {
        const length = lengthFor(signs(text).length) * PLANE
        const half = (length + ROPE * PLANE) / 2 + 40
        // The plane is ahead, the cloth behind it.
        const nose = facing * (half - 70)
        return { half, hasBand: false, actors: [
            { kind: cloth(FLIGHT, text, length / PLANE, PLANE, palette, true), x: nose - facing * (ROPE * PLANE + length / 2), y: sky },
            { kind: plane(FLIGHT, PLANE), x: nose, y: sky },
        ] }
    },
}

/** Anyone, with a thing. */
function anyone(random, style, uses) {
    return human(random, { body: bodyOf(random, style), uses, speed: WALK })
}

/**
 * Someone who holds up a pole at a place. The pole is there, and the feet are a little behind it.
 * @returns {Place}
 */
function holder(random, style, uses, x, facing, ground) {
    const body = bodyOf(random, style)
    const kind = human(random, { body, uses, speed: WALK })
    return { kind, x: x - facing * (HOLD + (BODIES[body].shoulders ?? 0)) * kind.size, y: ground }
}

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ text: string, type?: string, band?: boolean, style?: string, colors?: string }} options
 * @returns {import("../scene.js").Cast}
 */
function banner(size, random, { text, type = "signs", band = true, style, colors }) {
    const palette = paletteOf(colors)
    if (!Object.hasOwn(TYPES, type)) throw new Error(`ScreenEffects: there is no banner "${type}", only ${Object.keys(TYPES).join(", ")}`)
    const line = text.trim().replace(/\s+/g, " ")
    if (signs(line).length > LONGEST) throw new Error(`ScreenEffects: a banner has at most ${LONGEST} letters`)
    if (!line) return {}

    const { w, h } = worldOn(size)
    const facing = random() < 0.5 ? 1 : -1
    const ground = h - 8
    const { half, hasBand, actors } = TYPES[type](line, { facing, ground, sky: h * between(random, 0.15, 0.4) }, random, palette, style)
    const musicians = band && hasBand ? [drum, trombone, trumpet].map((thing, index) => ({ kind: anyone(random, style, thing), x: facing * (half + BAND * (index + 0.6)), y: ground })) : []
    // How far the first one is ahead of the middle
    const ahead = half + BAND * musicians.length
    const middle = facing > 0 ? -START - ahead : w + START + ahead
    return { actors: [...actors, ...musicians].map(({ kind, x, y }) => crossing(kind, { x: middle + x, y, facing }, random)) }
}

module.exports = banner
