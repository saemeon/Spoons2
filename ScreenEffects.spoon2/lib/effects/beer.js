// The screen fills up with beer: it is poured in from above, bubbles rise, and foam swims on it. Then someone
// drinks it, and it goes down again.

"use strict"

const { many, between, around, color } = require("../shapes.js")
const { smooth } = require("../sprites/outline.js")

const FILLS = 8
const STANDS = 3
const DRINKS = 3.2
const POURS = 1        // seconds until the stream is at the lower edge
const FULL = 0.84      // how high the beer gets, as a share of the screen
const STEP = 0.5       // seconds between two places of the surface
const BUBBLES = 150
const LINEAR = /** @type {const} */ ("linear")
const LIGHT = ["#ffc53a", "#f2a516"]

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {import("../timeline.js").Part[]}
 */
function beer({ w, h }, random) {
    const full = POURS + FILLS
    const drinks = full + STANDS
    const end = drinks + DRINKS
    /** How high the surface is at a time, from 0 to 1. */
    const level = (time) => {
        if (time <= full) return Math.max(0, (time - POURS) / FILLS)
        return time <= drinks ? 1 : Math.max(0, 1 - ((time - drinks) / DRINKS) ** 1.4)
    }
    const surface = (time) => h * (1.12 - (FULL + 0.12) * level(time))
    /** Up and down with the beer, and from side to side. */
    const floating = (sways, wide) => (time) => ({ transformation: { m11: 1, m12: 0, m21: 0, m22: 1, tX: wide * Math.sin(time * sways), tY: surface(time) + h * 0.006 * Math.sin(time * 2.6) } })
    const steps = (place) => many(Math.ceil((end - POURS) / STEP), (index) => ({ at: POURS + index * STEP, seconds: STEP, curve: LINEAR, to: place(Math.min(end, POURS + (index + 1) * STEP)) }))

    /** A shape with a wavy upper edge that goes far below the screen. */
    const body = (hex, alpha, high, waves, from) => {
        const top = many(17, (index) => [w * (index - 2) / 12, high * Math.sin(from + 2 * Math.PI * waves * index / 16)])
        return { type: "segments", action: "fill", closed: true, fillColor: color(hex, alpha),
            coordinates: [...top, [w * 1.25, h * 1.5], [-w * 0.25, h * 1.5]].map(([x, y]) => ({ x, y })) }
    }
    const back = floating(1.1, w * 0.03)
    const front = floating(-0.9, w * 0.04)
    const liquid = [[body(LIGHT[1], 0.6, h * 0.012, 3, 0), back], [body(LIGHT[0], 0.72, h * 0.01, 2.4, 2), front]].map(([element, place]) => ({ element: { ...element, .../** @type {any} */ (place)(0) }, steps: steps(place) }))

    // The foam: a cream with lumps above and below. There is less of it at first.
    const foam = [["#f3e3bd", 1.2, back, 26], ["#fffaf0", 1, front, 22]].map(([hex, thick, place, lumps], layer) => {
        const count = Number(lumps)
        const high = h * 0.075 * Number(thick)
        const upper = many(count, (index) => [w * (-0.12 + 1.24 * (index + 0.5) / count), -high * (index % 2 ? 1 : 0.72) * between(random, 0.85, 1.15)])
        const lower = many(count, (index) => [w * (1.12 - 1.24 * (index + 0.5) / count), high * (index % 2 ? 0.5 : 0.25) * between(random, 0.7, 1.3) + layer * 2])
        const shown = (time) => {
            const { transformation } = /** @type {any} */ (place)(time)
            return { transformation: { ...transformation, m22: 0.3 + 0.7 * Math.min(1, 2 * level(time)) } }
        }
        return { element: { type: "segments", action: "fill", closed: true, fillColor: color(hex, 1), coordinates: smooth([...upper, ...lower]), ...shown(0) }, steps: steps(shown) }
    })

    const bubbles = many(BUBBLES, () => {
        const width = h / 1100 * between(random, 6, 22)
        const seconds = between(random, 1.8, 3.6)
        const at = between(random, POURS + 2, drinks - seconds)
        const x = w * random()
        const sways = w * between(random, -0.012, 0.012)
        // Up to the foam, where that is by then
        const [from, to] = [h + 20, Math.min(h + 20, surface(at + seconds) + h * 0.05)]
        const look = (alpha) => ({ fillColor: color("#fff6d6", alpha) })
        const place = (share) => ({ frame: around({ x: x + sways * Math.sin(5 * share), y: from + (to - from) * share }, width * (0.7 + 0.3 * share)) })
        return { element: { type: "oval", action: "fill", ...look(0.75), ...place(0) }, steps: [
            ...many(3, (index) => ({ at: at + seconds * index / 3, seconds: seconds / 3, curve: LINEAR, to: place((index + 1) / 3) })),
            { at: at + seconds, seconds: 0.15, to: look(0) },
        ] }
    })

    // The stream falls in from above, until the glass is full.
    const middle = w * between(random, 0.35, 0.65)
    const wide = w * 0.022
    const stream = [[1, LIGHT[1], 0.95], [0.45, "#ffd873", 0.9]].map(([share, hex, alpha]) => {
        const half = wide * Number(share)
        const place = (y) => ({ transformation: { m11: 1, m12: 0, m21: 0, m22: 1, tX: middle, tY: y } })
        return {
            element: { type: "segments", action: "fill", closed: true, fillColor: color(hex, alpha), coordinates: smooth([[-half * 1.2, -40], [-half, h * 0.3], [-half * 0.8, h * 0.7], [-half, h * 1.2], [half, h * 1.2], [half * 0.8, h * 0.7], [half, h * 0.3], [half * 1.2, -40]]), ...place(-h * 1.3) },
            steps: [{ at: 0, seconds: POURS, curve: /** @type {const} */ ("easeIn"), to: place(0) }, { at: full - 0.5, seconds: 0.6, curve: /** @type {const} */ ("easeIn"), to: place(h * 1.3) }],
        }
    })
    return [...stream, ...liquid, ...bubbles, ...foam]
}

module.exports = beer
