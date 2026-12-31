// Someone who follows a way with a timetable, so that what they leave behind, such as the threads of a
// web, can be drawn as parts at the same times.

"use strict"

const { Vector, MovingEntity } = require("../engine/index.js")
const { Sprite, HIDDEN } = require("../sprites/sprite.js")

/**
 * Where one is `at` a time, and what it plays from then on.
 * @typedef {{ at: number, x: number, y: number, animation: string }} Stop
 *
 * A place to go to, at a `speed`, playing `animation`. There one `stays` some seconds and plays `doing`.
 * @typedef {{ x: number, y: number, speed?: number, animation?: string, stays?: number, doing?: string }} Place
 */

/**
 * The timetable of a way.
 * @param {Place[]} places The first one is where it begins
 * @param {{ at?: number, speed: number, animation: string }} usual What holds for places that do not say it
 * @returns {Stop[]}
 */
function timetable([first, ...places], { at = 0, speed: usual, animation: walks }) {
    /** @type {Stop[]} */
    const stops = []
    let [time, x, y] = [at, first.x, first.y]
    const stay = ({ stays = 0, doing = walks }) => {
        if (!stays) return
        stops.push({ at: time, x, y, animation: doing })
        time += stays
    }
    stay(first)
    for (const place of places) {
        const { speed = usual, animation = walks } = place
        stops.push({ at: time, x, y, animation })
        time += Math.hypot(place.x - x, place.y - y) / speed
        ;[x, y] = [place.x, place.y]
        stay(place)
    }
    stops.push({ at: time, x, y, animation: stops.at(-1)?.animation ?? walks })
    return stops
}

class Along extends MovingEntity {
    /**
     * @param {import("../sprites/sprite.js").Look} look
     * @param {Stop[]} stops
     * @param {() => number} random
     * @param {{ staysThere?: boolean }} [options] With `staysThere`, it is still to be seen at the end, but nobody waits for it
     */
    constructor(look, stops, random, { staysThere = false } = {}) {
        super()
        this.sprite = new Sprite(look, stops.at(-1).x >= stops[0].x ? 1 : -1, random)
        this.full = this.sprite.size
        this.staysThere = staysThere
        this.time = 0
        this.follow(stops)
    }

    /** Takes a way that begins now. @param {Stop[]} stops */
    follow(stops) {
        this.stops = stops
        this.time = 0
        this._place()
    }

    /** @param {number} delta */
    update(delta) {
        const { x, y } = this.position
        this.time += delta
        this._place()
        this.velocity.copy(new Vector((this.position.x - x) / delta, (this.position.y - y) / delta))
        this.sprite.update(delta, this.velocity)
        return this
    }

    isGone() {
        return this.time >= this.stops.at(-1).at
    }

    _place() {
        const { stops, time, sprite } = this
        const next = stops.findIndex(({ at }) => at > time)
        const [from, to] = next === -1 ? [stops.at(-1), stops.at(-1)] : [stops[Math.max(0, next - 1)], stops[next]]
        const share = to.at > from.at ? Math.max(0, time - from.at) / (to.at - from.at) : 0
        this.position.copy(new Vector(from.x + (to.x - from.x) * share, from.y + (to.y - from.y) * share))
        sprite.play(from.animation)
        // It is not to be seen before it comes, or after it has gone.
        const isThere = time >= stops[0].at && (next !== -1 || this.staysThere)
        sprite.size = isThere ? this.full : HIDDEN
    }
}

module.exports = { Along, timetable }
