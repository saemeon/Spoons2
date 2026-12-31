// Animals fall from above, land on the windows, walk along their upper edges, and drop from one to the next until
// they are down. Without a window, they walk along the lower edge.

"use strict"

const { many, between } = require("../shapes.js")
const { worldOn } = require("../scene.js")
const { ledges } = require("../ledges.js")
const { Along, timetable } = require("../actors/along.js")

const COUNT = 7
const GRAVITY = 1500
// How far one goes over the end of an edge before it falls
const OVER = 26

/**
 * How each one looks, `walks`, and what it `does` for some `seconds` when it stops.
 * @type {{ kind: import("../actors/actor.js").Kind, size: number, walks: string, speed: number, does: string, seconds: number }[]}
 */
const ANIMALS = [
    { kind: require("../kinds/cat.js"), size: 1.2, walks: "run", speed: 330, does: "sit", seconds: 2.2 },
    { kind: require("../kinds/penguin.js"), size: 1.05, walks: "waddle", speed: 75, does: "waddle", seconds: 0 },
    { kind: require("../kinds/rabbit.js"), size: 1.25, walks: "hop", speed: 210, does: "sit", seconds: 1.1 },
    { kind: require("../kinds/kangaroo.js"), size: 0.95, walks: "hop", speed: 180, does: "stand", seconds: 1.8 },
    { kind: require("../kinds/lion.js"), size: 0.9, walks: "walk", speed: 80, does: "roar", seconds: 2.2 },
    { kind: require("../kinds/elephant.js").calf, size: 0.75, walks: "walk", speed: 85, does: "trumpet", seconds: 2.6 },
]

/** The places of a fall, which gets faster. */
function fall(x, from, to, aside, animation) {
    const steps = 6
    const seconds = Math.sqrt(2 * (to - from) / GRAVITY)
    return many(steps, (index) => {
        const [before, after] = [index, index + 1].map((step) => ({ x: x + aside * step / steps, y: from + (to - from) * (step / steps) ** 2 }))
        return { ...after, animation, speed: Math.hypot(after.x - before.x, after.y - before.y) / (seconds / steps) }
    })
}

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ windows?: () => import("../ledges.js").Frame[] }} options
 * @returns {import("../scene.js").Cast}
 */
function rooftops(size, random, { windows = () => [] }) {
    const world = worldOn(size)
    const { w, h } = world
    const scale = size.w / w
    const frames = windows().map((frame) => ({ x: frame.x / scale, y: frame.y / scale, w: frame.w / scale, h: frame.h / scale }))
    const all = ledges(frames, world, { wide: 180, above: 130, below: 90 })
    const floor = h - 6
    const under = (x, y) => all.find((one) => one.y > y + 1 && x >= one.left && x <= one.right)

    const actors = many(COUNT, (index) => {
        const { kind, size: large, walks, speed, does, seconds } = ANIMALS[index % ANIMALS.length]
        // The first ones each take an edge of their own.
        const first = all.length ? all[index % all.length] : null
        let facing = random() < 0.5 ? 1 : -1
        let x = first ? between(random, first.left + 50, first.right - 50) : w * between(random, 0.15, 0.85)
        let y = -40
        /** @type {import("../actors/along.js").Place[]} */
        const way = [{ x, y }]
        for (;;) {
            const ledge = under(x, y)
            const ground = ledge ? ledge.y : floor
            way.push(...fall(x, y, ground, way.length > 1 ? facing * 20 : 0, walks))
            x = way.at(-1).x
            y = ground
            if (!ledge) break
            // It stops somewhere on the way to the end of the edge.
            const end = facing > 0 ? ledge.right + OVER : ledge.left - OVER
            way.push({ x: x + (end - x) * between(random, 0.3, 0.7), y, stays: seconds, doing: does }, { x: end, y })
            x = end
            // Not off the screen from up there
            if (x < 60 || x > w - 60) {
                facing = -facing
                x = Math.max(80, Math.min(w - 80, x))
                way.at(-1).x = x
                const back = facing > 0 ? ledge.right + OVER : ledge.left - OVER
                if (back < 60 || back > w - 60) {
                    // As wide as the screen: down it goes, where it is.
                    way.push({ x: w / 2, y })
                    x = w / 2
                } else {
                    way.push({ x: back, y })
                    x = back
                }
            }
        }
        way.push({ x: facing > 0 ? w + 150 : -150, y })
        const it = { ...kind, size: large }
        const stops = timetable(way, { at: index * between(random, 0.8, 1.4), speed, animation: walks })
        return new Along(/** @type {any} */ (it), stops, random)
    })
    return { actors }
}

module.exports = rooftops
