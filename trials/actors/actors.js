// Turns creatures into the parts that Effects plays. It does not touch `hs`.

"use strict"

const { between, many } = require("../../Effects.spoon2/lib/shapes.js")

const pick = (random, value) => Array.isArray(value) ? between(random, value[0], value[1]) : value
const choose = (random, list) => list[Math.floor(random() * list.length)]

/** A colour made darker: 1 leaves it, 0 is black. */
function shaded(hex, share) {
    const channel = (from) => Math.round(parseInt(hex.slice(from, from + 2), 16) * share).toString(16).padStart(2, "0")
    return `#${channel(1)}${channel(3)}${channel(5)}`
}

/** The gait from `start` until `end`: one step for each view, blended into the next. */
function* gait({ views, seconds, pause }, start, end, random) {
    const cycle = pick(random, seconds)
    let at = start
    let view = Math.floor(random() * views)
    yield { at: 0, seconds: 0, phase: view / views }
    while (at < end) {
        view = (view + 1) % views
        yield { at, seconds: cycle / views, phase: view / views }
        at += cycle / views
        if (pause && view === 0 && random() < pause.chance) {
            yield { at, seconds: 0.12, phase: pause.phase }
            at += pick(random, pause.seconds)
        }
    }
}

/** The matrix that puts a creature at a place, looking along its way. */
function placed({ x, y }, { x: dx, y: dy }, size, tilts) {
    const mirror = dx < 0 ? -1 : 1
    const tilt = tilts ? Math.atan2(dy, Math.abs(dx)) * 0.7 * mirror : 0
    const [cos, sin] = [Math.cos(tilt) * size, Math.sin(tilt) * size]
    return { m11: cos * mirror, m12: sin * mirror, m21: -sin, m22: cos, tX: x, tY: y }
}

/**
 * The parts of one animal. `way(share)` gives its place, from 0 at the start to 1 at the end.
 * @param {any} creature
 * @param {{ way: (share: number) => { x: number, y: number }, start: number, seconds: number, color: string, beats: number }} how `beats` is into how many straight pieces its way is cut
 * @param {() => number} random
 * @returns {import("../../Effects.spoon2/lib/timeline.js").Part[]}
 */
function actor(creature, { way, start, seconds, color, beats }, random) {
    const size = pick(random, creature.size)
    const matrix = (share) => {
        const [a, b] = [way(share - 0.01), way(share + 0.01)]
        return placed(way(share), { x: b.x - a.x, y: b.y - a.y }, size, creature.tilts)
    }
    const moves = many(beats, (index) => ({ at: start + seconds * index / beats, seconds: seconds / beats, curve: "linear", to: { transformation: matrix((index + 1) / beats) } }))
    const [first, ...views] = [...gait(creature.gait, start, start + seconds, random)].map((view) => ({ ...view, outlines: creature.draw(view.phase) }))
    return creature.limbs.map(({ name, shade }) => {
        const still = views.every(({ outlines }) => JSON.stringify(outlines[name]) === JSON.stringify(first.outlines[name]))
        return {
            element: { type: "segments", action: "fill", closed: true, fillColor: shaded(color, shade), coordinates: first.outlines[name], transformation: matrix(0) },
            steps: [...moves, ...(still ? [] : views.map(({ at, seconds: length, outlines }) => ({ at, seconds: length, curve: "linear", to: { coordinates: outlines[name] } })))],
        }
    })
}

/** A swarm that crosses the screen in a random direction, along a curve. */
function swarm(creature, { w, h }, random, { count, seconds, colors, margin = 300 }) {
    const right = random() < 0.5
    const [from, to] = [h * between(random, 0.2, 0.7), h * between(random, 0.15, 0.6)]
    const bow = h * between(random, -0.25, 0.25)
    const leader = (share) => {
        const across = -margin + (w + 2 * margin) * share
        return { x: right ? across : w - across, y: from + (to - from) * share + bow * Math.sin(Math.PI * share) }
    }
    return many(count, () => {
        const [dx, dy] = [between(random, -200, 200), between(random, -120, 120)]
        const [turn, phase, sway] = [between(random, 1, 2.2), random(), between(random, 15, 45)]
        // Each one swings around its own place in the swarm.
        const way = (share) => {
            const { x, y } = leader(share)
            const angle = 2 * Math.PI * (phase + turn * share)
            return { x: x + dx + sway * Math.cos(angle), y: y + dy + sway * Math.sin(angle) }
        }
        return actor(creature, { way, start: 0, seconds, color: choose(random, colors), beats: 20 }, random)
    }).flat()
}

/** Animals that run along the lower edge, one after the other. */
function run(creature, { w, h }, random, { count, seconds, colors, margin = 160 }) {
    const right = random() < 0.5
    return many(count, (index) => {
        const way = (share) => {
            const across = -margin + (w + 2 * margin) * share
            return { x: right ? across : w - across, y: h - 14 }
        }
        const start = index * between(random, 0.7, 1.1)
        return actor(creature, { way, start, seconds: pick(random, seconds), color: colors[index % colors.length], beats: 1 }, random)
    }).flat()
}

module.exports = { actor, swarm, run }
