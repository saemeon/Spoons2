// Rockets climb and burst in different shapes; their sparks sink and fade, and some burst again.
// Four at once end it.

"use strict"

const { COLORS, many, between, around, color } = require("../shapes.js")
const { directions } = require("../sparks.js")

/**
 * A burst: when, where, in which shape and colours, and how far its sparks fly.
 * @typedef {{ kind: string, at: number, place: Point, hex: string, other: string, reach: number }} Burst
 * @typedef {import("../timeline.js").Part} Part
 * @typedef {import("../shapes.js").Point} Point
 */

const KINDS = ["ball", "palm", "ring", "split", "heart", "star", "willow", "split", "ball", "willow"]
const FINALE = KINDS.length - 4   // the first of the four at the end
const CLIMB = 0.75                // seconds from the start of a rocket to its burst
const FLIGHT = 0.7                // seconds from the burst until its sparks are out
const END = 9.2

/**
 * How the sparks of a kind look. The tail begins at the share `from` of the way, and has no width
 * for sparks that are only dots, as a shape reads better in them. `sink` is a share of the height of
 * the screen, `fade` is in seconds. Without a `tint` they have the colours of the burst.
 * @type {Record<string, { tail: number, from: number, head: number, sink: number, fade: number, tint?: string, glitters?: boolean }>}
 */
const STYLES = {
    ball: { tail: 1.8, from: 0.5, head: 6, sink: 0.07, fade: 1.1, glitters: true },
    dots: { tail: 0, from: 1, head: 8, sink: 0.07, fade: 1.1, glitters: true },
    willow: { tail: 2, from: 0.3, head: 3.5, sink: 0.24, fade: 1.9, tint: "#ffcf70" },
    palm: { tail: 5, from: 0.1, head: 9, sink: 0.17, fade: 1.6, tint: "#ffb454", glitters: true },
    split: { tail: 2.5, from: 0.6, head: 7, sink: 0.01, fade: 0.25 },
    small: { tail: 1.5, from: 0.3, head: 4.5, sink: 0.05, fade: 0.9 },
}

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {Part[]}
 */
function fireworks(size, random) {
    return [night(), ...KINDS.flatMap((kind, index) => shot(size, random, kind, index))]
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
function shot({ w, h }, random, kind, index) {
    const last = index >= FINALE
    const start = last ? 5.1 + (index - FINALE) * 0.18 : 0.2 + index * 0.75
    const across = last ? 0.17 + 0.22 * (index - FINALE) : between(random, 0.15, 0.85)
    const place = { x: w * across, y: h * between(random, 0.28, 0.45) }
    const ground = { x: place.x + w * between(random, -0.05, 0.05), y: h + 10 }
    /** @type {Burst} */
    const burst = {
        kind, place, at: start + CLIMB, reach: h * between(random, 0.2, 0.27),
        hex: COLORS[index % COLORS.length], other: COLORS[(index + 2) % COLORS.length],
    }
    return [flash(burst, h), rocket(start, ground, place), ...embers(start, ground, place, random), ...sparks(burst, h, random)]
}

/** All sparks of a burst. Those of `split` burst again where they are after their flight. */
function sparks(burst, h, random) {
    const { kind, at, place, reach, hex, other } = burst
    return directions(kind, random).flatMap((direction, index) => {
        const parts = spark(burst, direction, index, h, random)
        if (kind !== "split") return parts
        const end = { x: place.x + direction.x * reach, y: place.y + direction.y * reach }
        return [...parts, ...sparks({ kind: "small", at: at + FLIGHT, place: end, reach: reach * 0.45, hex: index % 2 ? hex : other, other }, h, random)]
    })
}

/** The attributes of a line from one point to another. */
function streak(from, to) {
    return { coordinates: [{ x: from.x, y: from.y }, { x: to.x, y: to.y }] }
}

/** @returns {Part} */
function rocket(at, ground, place) {
    const tail = { x: ground.x, y: ground.y + 50 }
    return {
        element: { type: "segments", action: "stroke", strokeWidth: 3, strokeColor: color("#ffe2a8", 0.9), ...streak(tail, ground) },
        steps: [
            { at, seconds: CLIMB, curve: "easeOut", to: streak({ x: place.x, y: place.y + 40 }, place) },
            { at: at + CLIMB - 0.1, seconds: 0.2, to: { strokeColor: color("#ffe2a8", 0) } },
        ],
    }
}

/** What a rocket loses on its way: dots that sink and go out. */
function embers(start, ground, place, random) {
    return many(7, (index) => {
        // Where a rocket that slows down is after a share of its time
        const share = (index + 1) / 9
        const way = 1 - (1 - share) ** 2
        const at = { x: ground.x + (place.x - ground.x) * way + between(random, -4, 4), y: ground.y + (place.y - ground.y) * way }
        const dot = (down, size, alpha) => ({ frame: around({ x: at.x, y: at.y + down }, size), fillColor: color("#ffc56b", alpha) })
        return {
            element: { type: "oval", action: "fill", ...dot(0, 4, 0) },
            steps: [
                { at: start + share * CLIMB, seconds: 0.05, to: dot(0, 4, 0.9) },
                { at: start + share * CLIMB + 0.06, seconds: 0.7, curve: "easeIn", to: dot(between(random, 25, 60), 1.5, 0) },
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
 * One spark: a head, mostly with a tail, and sometimes a glitter where it goes out.
 * @param {Burst} burst
 * @param {import("../sparks.js").Direction} direction
 * @param {number} index
 * @param {number} h The height of the screen
 * @param {() => number} random
 * @returns {Part[]}
 */
function spark(burst, { x, y, inner }, index, h, random) {
    const { kind, place, reach } = burst
    const isDot = kind === "heart" || kind === "star" || (kind === "ring" && !inner)
    const style = STYLES[isDot ? "dots" : kind] ?? STYLES.ball
    const flight = {
        ...style, sink: h * style.sink,
        tint: style.tint ?? (inner ? burst.other : burst.hex),
        // Where the spark is after a share of its way, when it has sunk by `down`.
        point: (share, down) => ({ x: place.x + x * reach * share, y: place.y + y * reach * share + down }),
    }
    const parts = style.tail ? [tail(burst, flight), head(burst, flight)] : [head(burst, flight)]
    if (style.glitters && index % 2 === 0) parts.push(glitter(burst, flight, random))
    return parts
}

/** @returns {Part} */
function tail({ at, place }, { tail: width, from, sink, tint, fade, point }) {
    const visible = (alpha) => ({ strokeColor: color(tint, alpha) })
    return {
        element: { type: "segments", action: "stroke", strokeWidth: width, ...visible(0), ...streak(place, place) },
        steps: [
            { at, seconds: 0.05, to: visible(0.8) },
            { at, seconds: FLIGHT, curve: "easeOut", to: streak(point(from, 0), point(1, 0)) },
            // The tail comes after its head, and is short when it goes out.
            { at: at + FLIGHT, seconds: fade, curve: "easeIn", to: { ...streak(point(0.95, sink * 0.5), point(1.08, sink)), ...visible(0) } },
        ],
    }
}

/** @returns {Part} */
function head({ at, place }, { head: width, sink, tint, fade, point }) {
    const ball = (middle, size) => ({ frame: around(middle, size) })
    return {
        element: { type: "oval", action: "fill", fillColor: color("#ffffff", 0), ...ball(place, width) },
        steps: [
            { at, seconds: 0.05, to: { fillColor: color("#ffffff", 1) } },
            { at, seconds: FLIGHT, curve: "easeOut", to: ball(point(1, 0), width) },
            { at: at + 0.25, seconds: 0.45, to: { fillColor: color(tint, 1) } },
            { at: at + FLIGHT, seconds: fade, curve: "easeIn", to: { ...ball(point(1.08, sink), 1.5), fillColor: color(tint, 0) } },
        ],
    }
}

/** A dot that lights up once. */
function glitter(burst, { sink, point }, random) {
    const size = between(random, 3, 6)
    const at = burst.at + between(random, 1.1, 1.8)
    const place = point(between(random, 0.8, 1.15), sink * between(random, 0.3, 1))
    const visible = (alpha) => ({ fillColor: color("#fff6d8", alpha) })
    return {
        element: { type: "oval", action: "fill", ...visible(0), frame: { x: place.x, y: place.y, w: size, h: size } },
        steps: [
            { at, seconds: 0.05, to: visible(1) },
            { at: at + 0.07, seconds: 0.3, to: visible(0) },
        ],
    }
}

module.exports = fireworks
