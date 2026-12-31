// A scene: what can be seen, and what comes when. It is an act (see player.js), and does not
// touch `hs`.
//
// There are two sorts of things in it. Parts are known from the start, such as confetti: each has
// its steps (see timeline.js). Actors live: they go on in ticks, and at each one the engine lets
// all of them decide and move. All actors of a scene are in one world, so they can react to each
// other.

"use strict"

const { Vector, EntityManager } = require("./engine/index.js")
const timeline = require("./timeline.js")

/**
 * An entity that can be seen, such as an actor.
 * @typedef {import("./engine/index.js").MovingEntity & { sprite: import("./sprites/sprite.js").Sprite | import("./sprites/picture-sprite.js").PictureSprite, isGone: (size: { w: number, h: number }) => boolean }} Figure
 *
 * What an effect puts into a scene. `others` are entities that cannot be seen. The scene keeps
 * `pointer` where the mouse is.
 * @typedef {{ parts?: import("./timeline.js").Part[], actors?: Figure[], others?: import("./engine/index.js").GameEntity[], pointer?: import("./engine/index.js").Vector }} Cast
 *
 * `at` is after how many seconds it comes. With `when`, it waits first, for the entry before it:
 * until its actors are in the middle of the screen, or until it is over, whichever is first.
 * @typedef {Cast & { at?: number, when?: "middle" | "end" }} Entry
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
// So near the middle of the actors must be to the middle of the screen.
const NEAR = 60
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
 * An entry of a running scene: when it starts, and whether it is over.
 */
class Running {
    /**
     * @param {Entry} entry
     * @param {number} first The index of its first element
     * @param {number} scale
     */
    constructor({ parts = [], actors = [], others = [], pointer, at = 0, when }, first, scale) {
        this.at = at
        this.when = when
        this.actors = actors
        this.entities = [...others, ...actors]
        this.pointer = pointer
        this.scale = scale
        this.first = first
        /** When it starts, or null as long as it waits */
        this.start = null
        this.isPresent = false
        this.isOver = false
        this.clip = parts.length ? timeline.act(parts) : null
        /** @type {number | null} When the parts are to be asked again */
        this.again = null

        const drawn = this._draw()
        /** @type {Record<string, any>[]} */
        const looks = actors.flatMap(({ sprite }) => /** @type {Record<string, any>[]} */ (sprite.elements()))
        const figures = looks.map((element, index) => ({ ...element, ...drawn[index] }))
        this.elements = [...this.clip?.elements ?? [], ...figures]
        this.firstFigure = first + (this.clip?.elements.length ?? 0)
    }

    /** @param {number} now */
    begin(now) {
        this.start = now + this.at
        if (this.clip) this.again = this.start
    }

    /** The changes of the parts that begin by now. */
    play(now) {
        if (this.again === null || this.again > now) return []
        const { changes, again } = this.clip.next(now - this.start + EPSILON)
        this.again = again === null ? null : again + this.start
        return changes.map((change) => ({ ...change, attributes: new Map([...change.attributes].map(([index, values]) => [this.first + index, values])) }))
    }

    /** Where the actors are now. @returns {[number, Record<string, any>][]} */
    attributes() {
        return this._draw().map((values, index) => [this.firstFigure + index, values])
    }

    /** Whether the middle of the actors is in the middle of a world. */
    isInMiddle({ w }) {
        if (!this.isPresent) return false
        const mean = this.actors.reduce((sum, { position }) => sum + position.x, 0) / this.actors.length
        return Math.abs(mean - w / 2) < NEAR
    }

    _draw() {
        return this.actors.flatMap(({ sprite, position, velocity }) => sprite.draw(position, velocity, this.scale))
    }
}

/**
 * @param {Entry[]} entries The first one is drawn first
 * @param {{ w: number, h: number }} size The screen's
 * @returns {import("./player.js").Act}
 */
function scene(entries, size) {
    const world = worldOn(size)
    const scale = size.w / world.w
    const elements = []
    /** @type {Running[]} */
    const all = []
    for (const entry of entries) {
        all.push(new Running(entry, elements.length, scale))
        elements.push(...all.at(-1).elements)
    }
    all.forEach((one, index) => { if (!one.when || index === 0) one.begin(0) })

    const manager = new EntityManager()
    // Seconds that the world of the actors has gone on
    let lived = 0

    /** One tick of the world. */
    function live() {
        lived += TICK
        for (const one of all) {
            if (one.isPresent || one.start === null || one.start >= lived) continue
            one.isPresent = true
            for (const entity of one.entities) manager.add(entity)
        }
        manager.update(TICK)
    }

    const isLive = () => all.some(({ actors, start, isOver }) => actors.length > 0 && start !== null && !isOver)
    const present = () => all.filter(({ isPresent, isOver }) => isPresent && !isOver)

    /** @returns {import("./player.js").Move[]} */
    function playActors(now, pointer) {
        if (!isLive() || now < lived + TICK) return []
        // What is too long ago is left out.
        const ticks = Math.floor((now - lived + EPSILON) / TICK)
        if (ticks > CATCH_UP) lived += (ticks - CATCH_UP) * TICK
        if (pointer) for (const one of all) one.pointer?.copy(new Vector(pointer.x / scale, pointer.y / scale))
        for (let count = Math.min(ticks, CATCH_UP); count > 0; count--) live()
        if (!present().length) return []
        return [{ seconds: BLEND, curve: "linear", attributes: new Map(present().flatMap((one) => one.attributes())) }]
    }

    /** Finds out what is over now, and starts what has waited for it. Says whether something starts. */
    function goOn(now) {
        let isNew = false
        all.forEach((one, index) => {
            if (one.start === null) {
                const before = all[index - 1]
                if (!before.isOver && !(one.when === "middle" && before.isInMiddle(world))) return
                one.begin(now)
                isNew = true
            }
            if (one.isOver || one.start > now || one.again !== null) return
            const isEmpty = !one.actors.length || one.isPresent && (one.actors.every((actor) => actor.isGone(world)) || lived >= one.start + LIMIT)
            if (!isEmpty) return
            one.isOver = true
            if (one.isPresent) for (const entity of one.entities) manager.remove(entity)
        })
        return isNew
    }

    return {
        elements,
        next(now, pointer) {
            const changes = playActors(now, pointer)
            do changes.push(...all.flatMap((one) => one.play(now)))
            while (goOn(now))
            const times = all.flatMap(({ again }) => again === null ? [] : [again])
            if (isLive()) times.push(lived + TICK)
            return { changes, again: times.length ? Math.min(...times) : null }
        },
    }
}

module.exports = { scene, worldOn, TICK, LIMIT }
