// Rockets climb and burst in different shapes. Each spark flies on a way of its own: the air slows
// it down, it bends to a side and sinks, and it goes out in its own time. Some burst again. Four
// rockets at once end it.

"use strict"

const { COLORS, many, between, choose, around, color } = require("../shapes.js")
const { directions } = require("../sparks.js")

/**
 * A burst: when, where, in which shape and colours, and how far its sparks fly.
 * @typedef {{ kind: string, at: number, place: Point, hex: string, other: string, reach: number }} Burst
 *
 * Where a spark is, some seconds after its burst.
 * @typedef {(seconds: number) => Point} Way
 * @typedef {import("../timeline.js").Part} Part
 * @typedef {import("../shapes.js").Point} Point
 */

const KINDS = ["ball", "palm", "ring", "split", "heart", "star"]   // in any order
const FINALE = ["willow", "split", "ball", "willow"]
const CLIMB = 0.75    // seconds from the start of a rocket to its burst
const FLIGHT = 0.65   // seconds until the sparks of `split` burst again
const DRAG = 3.5      // how fast the air slows a spark down: after 0.65 seconds it has flown 0.9 of its way
const END = 9.2

// The seconds after a burst at which its sparks take a new direction. They are the same for all, so
// that few changes are needed, and close at first, when the sparks are fast.
const TURNS = [0.06, 0.14, 0.25, 0.4, 0.6, 0.85, 1.15, 1.5, 1.9, 2.4]

/**
 * How the sparks of a kind look and fly. The tail is as long as the way of the last `trail` seconds,
 * drawn with so many `bends`, and has no width for sparks that are only dots, as a shape reads better in them. `sink` is how
 * fast a spark falls in the end, in heights of the screen a second. `wild` is how much sparks
 * differ, from 0 to 1. Without a `tint` they have the colours of the burst.
 * @type {Record<string, { tail: number, trail: number, bends: number, head: number, sink: number, life: [number, number], wild: number, tint?: string, glitters?: boolean }>}
 */
const STYLES = {
    ball: { tail: 1.8, trail: 0.22, bends: 3, head: 5.5, sink: 0.13, life: [0.8, 1.9], wild: 1, glitters: true },
    dots: { tail: 0, trail: 0, bends: 0, head: 8, sink: 0.05, life: [1.3, 1.9], wild: 0.12, glitters: true },
    willow: { tail: 2, trail: 0.6, bends: 8, head: 3.5, sink: 0.17, life: [1.6, 2.4], wild: 0.8, tint: "#ffcf70" },
    palm: { tail: 4.5, trail: 0.5, bends: 8, head: 8, sink: 0.2, life: [1.3, 2.1], wild: 0.9, tint: "#ffb454", glitters: true },
    split: { tail: 2.5, trail: 0.2, bends: 3, head: 7, sink: 0.13, life: [FLIGHT, FLIGHT], wild: 0.9 },
    small: { tail: 1.5, trail: 0.18, bends: 2, head: 4.5, sink: 0.1, life: [0.5, 1.4], wild: 1 },
}

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {Part[]}
 */
function fireworks(size, random) {
    const order = KINDS.map((kind) => ({ kind, place: random() })).sort((a, b) => a.place - b.place)
    return [
        night(),
        ...order.flatMap(({ kind }, index) => shot(size, random, {
            kind, start: 0.3 + index * 0.78 + between(random, -0.25, 0.25), across: between(random, 0.15, 0.85),
        })),
        ...FINALE.flatMap((kind, index) => shot(size, random, {
            kind, start: 5.2 + index * 0.16 + between(random, -0.08, 0.08), across: 0.17 + 0.22 * index + between(random, -0.05, 0.05),
        })),
    ]
}

/** @returns {Part} */
function night() {
    const dark = (alpha) => ({ fillColor: color("#050714", alpha) })
    return {
        element: { type: "rectangle", action: "fill", ...dark(0) },
        steps: [{ at: 0, seconds: 0.6, to: dark(0.75) }, { at: END - 0.8, seconds: 0.8, to: dark(0) }],
    }
}

/** A rocket and all that comes from it. */
function shot({ w, h }, random, { kind, start, across }) {
    const place = { x: w * across, y: h * between(random, 0.22, 0.48) }
    const ground = { x: place.x + w * between(random, -0.08, 0.08), y: h + 60 }
    const bend = w * between(random, -0.03, 0.03)
    /** Where the rocket is after a share of its time: it slows down, on a curve. */
    const climb = (share) => {
        const way = 1 - (1 - share) ** 2
        return { x: ground.x + (place.x - ground.x) * way + bend * Math.sin(Math.PI * way), y: ground.y + (place.y - ground.y) * way }
    }
    const first = Math.floor(random() * COLORS.length)
    /** @type {Burst} */
    const burst = {
        kind, place, at: start + CLIMB, reach: h * between(random, 0.17, 0.31),
        hex: COLORS[first], other: COLORS[(first + 2) % COLORS.length],
    }
    return [flash(burst, h), rocket(start, climb), ...embers(start, climb, random), ...sparks(burst, h, random)]
}

/** All sparks of a burst. Those of `split` burst again where they are after their flight. */
function sparks(burst, h, random) {
    const { kind, at, reach, hex, other } = burst
    return directions(kind, random).flatMap((direction, index) => {
        const isDot = kind === "heart" || kind === "star" || (kind === "ring" && !direction.inner)
        const style = STYLES[isDot ? "dots" : kind] ?? STYLES.ball
        const way = wayOf(burst, direction, style, h, random)
        const parts = spark(burst, style, way, style.tint ?? (direction.inner ? other : hex), random)
        if (style.glitters && index % 2 === 0) parts.push(glitter(burst, way, random))
        if (kind !== "split") return parts
        const next = { kind: "small", at: at + FLIGHT, place: way(FLIGHT), reach: reach * between(random, 0.3, 0.55), hex: choose(random, [hex, other]), other }
        return [...parts, ...sparks(next, h, random)]
    })
}

/**
 * The way of one spark. Each has a little other direction, speed and bend than the next one.
 * @param {Burst} burst
 * @param {import("../sparks.js").Direction} direction
 * @param {{ sink: number, wild: number }} style
 * @param {number} h The height of the screen
 * @param {() => number} random
 * @returns {Way}
 */
function wayOf({ place, reach }, { x, y }, { sink, wild }, h, random) {
    const turn = wild * between(random, -0.2, 0.2)
    const far = reach * (1 + wild * between(random, -0.35, 0.35))
    const bend = wild * between(random, -0.3, 0.3)
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)]
    const [ahead, down] = [x * cos - y * sin, x * sin + y * cos]
    return (seconds) => {
        const share = 1 - Math.exp(-DRAG * seconds)
        const [out, aside] = [far * share, far * share * bend * seconds]
        return {
            x: place.x + ahead * out - down * aside,
            y: place.y + down * out + ahead * aside + sink * h * (seconds - share / DRAG),
        }
    }
}

/** The attributes of a line from one point to another. */
function streak(from, to) {
    return { coordinates: [{ x: from.x, y: from.y }, { x: to.x, y: to.y }] }
}

/** @returns {Part} */
function rocket(at, climb) {
    const count = 5
    const line = (share) => streak(climb(Math.max(0, share - 0.12)), climb(share))
    return {
        element: { type: "segments", action: "stroke", strokeWidth: 3, strokeColor: color("#ffe2a8", 0.9), ...line(0) },
        steps: [
            ...many(count, (index) => ({ at: at + CLIMB * index / count, seconds: CLIMB / count, curve: /** @type {const} */ ("linear"), to: line((index + 1) / count) })),
            { at: at + CLIMB - 0.1, seconds: 0.2, to: { strokeColor: color("#ffe2a8", 0) } },
        ],
    }
}

/** What a rocket loses on its way: dots that sink and go out. */
function embers(start, climb, random) {
    return many(9, (index) => {
        const share = (index + between(random, 0.5, 1.5)) / 11
        const { x, y } = climb(share)
        const dot = (aside, down, size, alpha) => ({ frame: around({ x: x + aside, y: y + down }, size), fillColor: color("#ffc56b", alpha) })
        return {
            element: { type: "oval", action: "fill", ...dot(0, 0, 4, 0) },
            steps: [
                { at: start + share * CLIMB, seconds: 0.05, to: dot(0, 0, 4, 0.9) },
                { at: start + share * CLIMB + 0.06, seconds: 0.7, curve: "easeIn", to: dot(between(random, -14, 14), between(random, 25, 60), 1.5, 0) },
            ],
        }
    })
}

/**
 * The light of a burst, only around its place.
 * @returns {Part}
 */
function flash({ at, place, hex }, h) {
    const glow = (radius, alpha) => ({
        frame: around(place, radius * 2),
        fillGradientColors: [color("#ffffff", alpha), color(hex, alpha * 0.4), color(hex, 0)],
    })
    return {
        element: { type: "oval", action: "fill", fillGradient: "radial", ...glow(10, 0) },
        steps: [
            { at, seconds: 0.08, to: glow(h * 0.1, 0.8) },
            { at: at + 0.09, seconds: 0.8, curve: "easeOut", to: glow(h * 0.2, 0) },
        ],
    }
}

/**
 * One spark: a head, mostly with a tail that lies on the way it has come.
 * @param {Burst} burst
 * @param {typeof STYLES[string]} style
 * @param {Way} way
 * @param {string} tint
 * @param {() => number} random
 * @returns {Part[]}
 */
function spark({ at }, { tail, trail, bends, head, life }, way, tint, random) {
    const end = between(random, life[0], life[1])
    // Until the first turn at which it is out
    const turns = TURNS.slice(0, TURNS.findIndex((seconds) => seconds >= end) + 1)
    // It is bright for half of its life, and then goes out.
    const light = (seconds) => Math.max(0, Math.min(1, 2 * (1 - seconds / end)))
    const steps = (attributes) => turns.map((seconds, index) => {
        const before = index ? turns[index - 1] : 0
        return { at: at + before, seconds: seconds - before, curve: /** @type {const} */ ("linear"), to: attributes(seconds) }
    })

    const ball = (seconds) => ({
        frame: around(way(seconds), head * (1 - 0.7 * Math.min(1, seconds / end))),
        fillColor: color(seconds < 0.2 ? "#ffffff" : tint, light(seconds)),
    })
    const line = (seconds) => ({
        coordinates: many(bends + 1, (index) => way(Math.max(0, seconds - trail * index / bends))),
        strokeColor: color(tint, 0.8 * light(seconds)),
    })
    const parts = [{ element: { type: "oval", action: "fill", ...ball(0), fillColor: color("#ffffff", 0) }, steps: steps(ball) }]
    if (!tail) return parts
    return [{ element: { type: "segments", action: "stroke", strokeWidth: tail, ...line(0), strokeColor: color(tint, 0) }, steps: steps(line) }, ...parts]
}

/** A dot near the way of a spark that lights up once. */
function glitter({ at: begin }, way, random) {
    const seconds = between(random, 0.8, 1.9)
    const at = begin + seconds
    const { x, y } = way(seconds)
    const visible = (alpha) => ({ fillColor: color("#fff6d8", alpha) })
    return {
        element: { type: "oval", action: "fill", ...visible(0), frame: around({ x: x + between(random, -10, 10), y: y + between(random, -10, 10) }, between(random, 2.5, 6)) },
        steps: [
            { at, seconds: 0.05, to: visible(1) },
            { at: at + 0.07, seconds: 0.3, to: visible(0) },
        ],
    }
}

module.exports = fireworks
