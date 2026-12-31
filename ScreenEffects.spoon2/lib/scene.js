// A scene: what can be seen, and what comes when. It is an act (see player.js), and does not
// touch `hs`.
//
// There are two sorts of things in it. Parts are known from the start, such as confetti: each has
// its steps (see timeline.js). Actors live: they go on in ticks, and at each one the engine lets
// all of them decide and move. All actors of a scene are in one world, so they can react to each
// other.

"use strict"

const { EntityManager } = require("./engine/index.js")
const timeline = require("./timeline.js")

/**
 * What an effect puts into a scene. `others` are entities that cannot be seen.
 * @typedef {{ parts?: import("./timeline.js").Part[], actors?: import("./actors/actor.js").Actor[], others?: import("./engine/index.js").GameEntity[] }} Cast
 *
 * `at` is after how many seconds it comes.
 * @typedef {Cast & { at?: number }} Entry
 */

const TICK = 1 / 15
// A blend takes a little longer than a tick, so that nothing stands still when a tick is late.
const BLEND = 1.3 * TICK
// So many ticks are made up for when the computer was busy. More would look like a jump.
const CATCH_UP = 3
// Actors that are still there after so many seconds are taken away.
const LIMIT = 120
// A time that is computed can be too early by its last digits, and would then come again and again.
const EPSILON = 1e-6
// The width that all lengths of actors are for. On a larger screen they are larger, not slower.
const WIDTH = 1800

/**
 * The size of the world of the actors on a screen of a size.
 * @param {{ w: number, h: number }} size
 */
function worldOn({ w, h }) {
    return { w: WIDTH, h: WIDTH * h / w }
}

/**
 * A group of actors that comes at one time, and where their elements are.
 * @param {Entry} entry
 * @param {number} first The index of its first element
 * @param {number} scale
 */
function troupe({ at = 0, actors = [], others = [] }, first, scale) {
    const draw = () => actors.flatMap(({ sprite, position, velocity }) => sprite.draw(position, velocity, scale))
    return {
        at, actors, others,
        elements: () => {
            const drawn = draw()
            return actors.flatMap(({ sprite }) => sprite.elements()).map((element, index) => ({ ...element, ...drawn[index] }))
        },
        /** @returns {[number, Record<string, any>][]} */
        attributes: () => draw().map((values, index) => [first + index, values]),
    }
}

/**
 * @param {Entry[]} entries The first one is drawn first
 * @param {{ w: number, h: number }} size The screen's
 * @returns {import("./player.js").Act}
 */
function scene(entries, size) {
    const world = worldOn(size)
    const elements = []
    const clips = []
    const waiting = []
    for (const entry of entries) {
        if (entry.parts?.length) {
            clips.push({ at: entry.at ?? 0, first: elements.length, act: timeline.act(entry.parts), again: entry.at ?? 0 })
            elements.push(...clips.at(-1).act.elements)
        }
        if (entry.actors?.length) {
            const one = troupe(entry, elements.length, size.w / world.w)
            waiting.push(one)
            elements.push(...one.elements())
        }
    }
    waiting.sort((a, b) => a.at - b.at)

    const manager = new EntityManager()
    const present = []
    const last = waiting.at(-1)?.at ?? 0
    // Seconds that the world of the actors has gone on
    let lived = 0

    /** The changes of the parts that begin by now. */
    function playClips(now) {
        return clips.filter(({ again }) => again !== null && again <= now).flatMap((clip) => {
            const { changes, again } = clip.act.next(now - clip.at + EPSILON)
            clip.again = again === null ? null : again + clip.at
            return changes.map((change) => ({ ...change, attributes: new Map([...change.attributes].map(([index, values]) => [clip.first + index, values])) }))
        })
    }

    /** One tick of the world. */
    function live() {
        lived += TICK
        while (waiting.length && waiting[0].at < lived) {
            const one = waiting.shift()
            for (const entity of [...one.others, ...one.actors]) manager.add(entity)
            present.push(one)
        }
        manager.update(TICK)
    }

    const isLive = () => waiting.length > 0 || (lived < last + LIMIT && present.some(({ actors }) => actors.some((actor) => !actor.isGone(world))))

    function playActors(now) {
        if (!isLive() || now < lived + TICK) return []
        // What is too long ago is left out.
        const ticks = Math.floor((now - lived + EPSILON) / TICK)
        if (ticks > CATCH_UP) lived += (ticks - CATCH_UP) * TICK
        for (let count = Math.min(ticks, CATCH_UP); count > 0; count--) live()
        if (!present.length) return []
        return [{ seconds: BLEND, curve: /** @type {const} */ ("linear"), attributes: new Map(present.flatMap(({ attributes }) => attributes())) }]
    }

    return {
        elements,
        next(now) {
            const changes = [...playClips(now), ...playActors(now)]
            const times = clips.flatMap(({ again }) => again === null ? [] : [again])
            if (isLive()) times.push(lived + TICK)
            return { changes, again: times.length ? Math.min(...times) : null }
        },
    }
}

module.exports = { scene, worldOn, TICK, LIMIT }
