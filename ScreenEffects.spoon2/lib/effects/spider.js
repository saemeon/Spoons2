// A spider comes down on a thread, spins a web, and waits in the middle of it. It runs away from the mouse.

"use strict"

const { Vector, GameEntity } = require("../engine/index.js")
const { many, between, color } = require("../shapes.js")
const { worldOn } = require("../scene.js")
const { Along, timetable } = require("../actors/along.js")
const { spider: look } = require("../kinds/insects.js")

// Seconds that it waits in the web, and that the web is still there after that
const WAITS = 6
const STAYS = 2.5
// How near the mouse may come
const SHY = 190
// A thread hangs so much toward the middle of the web, as a share of how far away it is.
const HANGS = 0.95

/** Lets it run when the mouse comes near and the web is done. It cannot be seen. */
class Watch extends GameEntity {
    /**
     * @param {InstanceType<typeof Along>} spider
     * @param {number} from When the web is done
     * @param {Vector} pointer
     * @param {import("../actors/along.js").Place[]} away
     */
    constructor(spider, from, pointer, away) {
        super()
        // Far away, so that nobody takes it for a neighbour
        this.position.copy(new Vector(-1e9, -1e9))
        this.spider = spider
        this.from = from
        this.pointer = pointer
        this.away = away
        this.hasRun = false
    }

    update() {
        const { spider } = this
        if (this.hasRun || spider.time < this.from || spider.position.distanceTo(this.pointer) > SHY) return this
        this.hasRun = true
        const { x, y } = spider.position
        spider.follow(timetable([{ x, y }, ...this.away], { speed: 1500, animation: "walk" }))
        return this
    }
}

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ type?: string }} options
 * @returns {import("../scene.js").Cast}
 */
function spider(size, random, { type = "corner" }) {
    if (type !== "corner" && type !== "screen") throw new Error(`ScreenEffects: there is no web "${type}", only corner, screen`)
    const { w, h } = worldOn(size)
    const scale = size.w / w
    const isLeft = random() < 0.5
    const isWhole = type === "screen"
    /** @type {{ x: number, y: number }} */
    const hub = isWhole ? { x: w * between(random, 0.44, 0.56), y: h * between(random, 0.42, 0.52) } : { x: isLeft ? 300 : w - 300, y: 280 }
    const [spokes, rings] = isWhole ? [14, 8] : [14, 7]
    const angles = many(spokes, (index) => 2 * Math.PI * (index + between(random, -0.16, 0.16)) / spokes)
    const reach = isWhole ? Math.hypot(w, h) * 0.6 : h * 0.52
    // In a corner, the threads end at the edges of the screen.
    const toEdge = (angle) => isWhole ? Infinity : Math.min(
        Math.cos(angle) > 0 ? (w - hub.x) / Math.cos(angle) : Math.cos(angle) < 0 ? -hub.x / Math.cos(angle) : Infinity, Math.sin(angle) < 0 ? -hub.y / Math.sin(angle) : Infinity)
    const longs = angles.map((angle) => Math.min(toEdge(angle), reach * between(random, 0.94, 1.06)))
    const on = (index, share) => ({ x: hub.x + Math.cos(angles[index]) * longs[index] * share, y: hub.y + Math.sin(angles[index]) * longs[index] * share })

    // Its way, with a thread behind it or not
    /** @type {{ x: number, y: number, speed: number, isThread?: boolean, hangs?: boolean }[]} */
    const way = [{ x: hub.x, y: -90, speed: 1 }, { ...hub, speed: 340, isThread: true }]
    const quick = isWhole ? 4000 : 2400
    angles.forEach((_, index) => {
        // Out on one, over to the next, and back on that.
        if (index % 2 === 0) way.push({ ...on(index, 1), speed: quick, isThread: true }, { ...on((index + 1) % spokes, 1), speed: quick }, { ...hub, speed: quick, isThread: true })
    })
    // Around and around, from the middle out
    many(rings * spokes + 1, (index) => {
        way.push({ ...on(index % spokes, 0.1 + 0.84 * index / (rings * spokes)), speed: quick * 1.25, isThread: index > 0, hangs: true })
    })
    way.push({ ...hub, speed: quick })
    const stops = timetable(way, { speed: 1, animation: "walk" })
    const done = stops.at(-1).at
    const out = { x: hub.x, y: -120 }
    const all = [...stops.slice(0, -1), ...timetable([{ ...hub, stays: WAITS, doing: "sit" }, { ...out, speed: 520 }], { at: done, speed: 1, animation: "walk" })]
    const end = all.at(-1).at + STAYS

    const threads = way.slice(1).flatMap(({ isThread, hangs }, index) => {
        if (!isThread) return []
        const [from, to] = [stops[index], stops[index + 1]]
        const middle = [0, 1].map((axis) => { const key = axis ? "y" : "x"; const half = (from[key] + to[key]) / 2; return hangs ? hub[key] + (half - hub[key]) * HANGS : half })
        const at = ({ x, y }) => ({ x: x * scale, y: y * scale })
        const half = at({ x: middle[0], y: middle[1] })
        const look = (alpha) => ({ strokeColor: color("#f4f6fa", alpha) })
        const seconds = to.at - from.at
        return [{
            element: { type: "segments", action: "stroke", strokeWidth: (hangs ? 1.5 : 2.2) * scale, ...look(0.95), coordinates: [at(from), at(from), at(from)],
                // Without a shadow, a thread cannot be seen over a white window.
                withShadow: true, shadow: { blurRadius: 2, color: { alpha: 0.7 }, offset: { x: 0, y: 0 } } },
            steps: [
                { at: from.at, seconds: seconds / 2, curve: /** @type {const} */ ("linear"), to: { coordinates: [at(from), half, half] } },
                { at: from.at + seconds / 2, seconds: seconds / 2, curve: /** @type {const} */ ("linear"), to: { coordinates: [at(from), half, at(to)] } },
                { at: end, seconds: 1.5, to: { ...look(0), shadow: { blurRadius: 2, color: { alpha: 0 }, offset: { x: 0, y: 0 } } } },
            ],
        }]
    })
    const it = new Along(look, all, random)
    // Far away until the scene knows where the mouse is
    const pointer = new Vector(-1e6, -1e6)
    const far = { x: isLeft ? -150 : w + 150, y: hub.y + 150 }
    return { parts: threads, actors: [it], others: [new Watch(it, done, pointer, [far])], pointer }
}

module.exports = spider
