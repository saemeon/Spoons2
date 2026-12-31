// Someone throws a stone at the screen, and it breaks: cracks run over it, and pieces fall out. Then they fly back,
// and the cracks close.

"use strict"

const { many, between, color } = require("../shapes.js")
const { worldOn } = require("../scene.js")
const { crossing } = require("../actors/crossing.js")
const { acting, bodyOf } = require("../kinds/human/human.js")
const { toss, rest } = require("../kinds/human/arms.js")
const { glyph } = require("../sprites/things.js")

const RAYS = 15
// How far the rings of cracks are from the middle, as shares of the height. The pieces inside the third one fall.
const RINGS = [0.035, 0.09, 0.17, 0.29, 0.46, 0.72]
const FALLS = 3
const SPEED = 330
// Seconds that the stone flies, and that the screen stays broken
const FLIGHT = 0.42
const BROKEN = 5
const LINEAR = /** @type {const} */ ("linear")

/** A matrix that turns around a middle, and moves. */
const moved = (middle, degrees, x, y) => {
    const [cos, sin] = [Math.cos(degrees * Math.PI / 180), Math.sin(degrees * Math.PI / 180)]
    return { transformation: { m11: cos, m12: sin, m21: -sin, m22: cos, tX: middle.x - cos * middle.x + sin * middle.y + x, tY: middle.y - sin * middle.x - cos * middle.y + y } }
}

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ style?: string }} options
 * @returns {import("../scene.js").Cast}
 */
function glass(size, random, { style }) {
    const world = worldOn(size)
    const scale = size.w / world.w
    const { w, h } = size
    const facing = random() < 0.5 ? 1 : -1
    const middle = { x: w * between(random, 0.42, 0.58), y: h * between(random, 0.34, 0.5) }

    // They come from the side, stop, throw, look, and go on.
    const start = -170
    const place = world.w * between(random, 0.2, 0.28)
    const comes = (place - start) / SPEED
    const thrower = crossing(acting(random, { body: bodyOf(random, style), does: {
        come: { speed: SPEED, lasts: comes, next: ["toss"] },
        toss: { gesture: toss, stands: true, seconds: 0.8, speed: 0, lasts: 0.75, next: ["look"] },
        look: { gesture: rest, stands: true, speed: 0, lasts: BROKEN - 2.5, next: ["leave"] },
        leave: { speed: SPEED * 1.3, lasts: 60, next: ["leave"] },
    } }), { x: facing > 0 ? start : world.w - start, y: world.h - 12, facing }, random)
    const leaves = comes + 0.45
    const hits = leaves + FLIGHT
    const heals = hits + BROKEN

    // The corners of all pieces: along each ray, one in each ring
    const angles = many(RAYS, (index) => 2 * Math.PI * (index + between(random, -0.3, 0.3)) / RAYS)
    const corners = angles.map((angle) => RINGS.map((ring) => {
        const [far, turned] = [ring * h * between(random, 0.82, 1.2), angle + between(random, -0.06, 0.06)]
        return { x: middle.x + far * Math.cos(turned), y: middle.y + far * Math.sin(turned) }
    }))
    const next = (index) => (index + 1) % RAYS
    const edge = angles.map((angle) => ({ x: middle.x + w * Math.cos(angle), y: middle.y + w * Math.sin(angle) }))
    /** The piece between two rays and two rings. */
    const piece = (ray, ring) => [ring ? corners[ray][ring - 1] : middle, corners[ray][ring], corners[next(ray)][ring], ...ring ? [corners[next(ray)][ring - 1]] : []]

    const clear = (key, hex, alpha) => (shown) => ({ [key]: color(hex, shown ? alpha : 0) })
    /** Something that is there from when it cracks to when it heals. `late` is how much later it comes. */
    const crack = (element, look, late) => ({ element: { ...element, ...look(false) }, steps: [
        { at: hits + late, seconds: 0.05, curve: LINEAR, to: look(true) }, { at: heals + 0.5 - late, seconds: 0.6, to: look(false) },
    ] })
    const late = (ring) => 0.035 * ring
    const line = (coordinates, wide, ring) => [["#0c1016", 0.55, 2.2], ["#ffffff", 0.9, 1]].map(([hex, alpha, more]) => crack(
        { type: "segments", action: "stroke", coordinates, strokeWidth: wide * Number(more) * scale }, clear("strokeColor", hex, alpha), late(ring)))

    // Light on the pieces that stay, each a little different
    const glints = many(RAYS, (ray) => many(RINGS.length - FALLS, (index) => index + FALLS).filter(() => random() < 0.6).map((ring) => crack(
        { type: "segments", action: "fill", closed: true, coordinates: piece(ray, ring) }, clear("fillColor", random() < 0.7 ? "#ffffff" : "#0c1016", between(random, 0.04, 0.14)), late(ring)))).flat()
    const cracks = [
        ...corners.flatMap((ray, index) => line([ray[FALLS - 1], ...ray.slice(FALLS), edge[index]], 1.5, 3)),
        ...many(RAYS, (ray) => many(RINGS.length - FALLS + 1, (index) => index + FALLS - 1).filter((ring) => ring === FALLS - 1 || random() < 0.72).flatMap((ring) => line([corners[ray][ring], corners[next(ray)][ring]], 1.2, ring))).flat(),
    ]
    const hole = crack({ type: "segments", action: "fill", closed: true, coordinates: corners.map((ray) => ray[FALLS - 1]) }, clear("fillColor", "#0b0d13", 0.93), 0)

    const pieces = many(RAYS, (ray) => many(FALLS, (ring) => {
        const points = piece(ray, ring)
        const centre = { x: points.reduce((sum, { x }) => sum + x, 0) / points.length, y: points.reduce((sum, { y }) => sum + y, 0) / points.length }
        const [turns, aside] = [between(random, -75, 75), (centre.x - middle.x) * between(random, 0.8, 2.6) + between(random, -30, 30)]
        const look = clear("fillColor", ["#dcecf5", "#c2d8e6", "#f2f9fd"][(ray + ring) % 3], between(random, 0.6, 0.9))
        const home = moved(centre, 0, 0, 0)
        const falls = hits + 0.12 + random() * 0.8
        return {
            element: { type: "segments", action: "fill", closed: true, coordinates: points, ...look(false), ...home },
            steps: [
                { at: hits, seconds: 0.03, curve: LINEAR, to: look(true) },
                { at: falls, seconds: between(random, 0.75, 1), curve: /** @type {const} */ ("easeIn"), to: moved(centre, turns, aside, h * 1.15 - centre.y) },
                { at: heals - 0.6 + 0.4 * random(), seconds: 0.6, curve: /** @type {const} */ ("easeOut"), to: home },
                { at: heals + 0.5, seconds: 0.5, to: look(false) },
            ],
        }
    })).flat()

    // The stone gets larger, as it comes at whoever looks at the screen.
    const hand = { x: (facing > 0 ? place + 30 : world.w - place - 30) * scale, y: (world.h - 140) * scale }
    const stone = glyph("🪨")
    const at = (point, large) => ({ transformation: { m11: large, m12: 0, m21: 0, m22: large, tX: point.x, tY: point.y } })
    const large = (points) => points * scale / stone.h
    const flies = { element: { thing: stone, frame: { x: -stone.w / 2, y: -stone.h / 2, w: stone.w, h: stone.h }, ...at(hand, 0.001) }, steps: [
        { at: leaves - 0.02, seconds: 0.02, curve: LINEAR, to: at(hand, large(26)) },
        { at: leaves, seconds: FLIGHT, curve: LINEAR, to: at(middle, large(105)) },
        { at: hits, seconds: 0.12, curve: LINEAR, to: at({ x: middle.x, y: middle.y + 20 * scale }, 0.001) },
    ] }
    return { parts: [...glints, hole, ...cracks, ...pieces, flies], actors: [thrower] }
}

module.exports = glass
