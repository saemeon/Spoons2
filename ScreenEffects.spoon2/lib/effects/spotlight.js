// The screen gets dark, but for a round light that follows the mouse.

"use strict"

const { Vector, MovingEntity } = require("../engine/index.js")
const { many, color } = require("../shapes.js")
const { worldOn } = require("../scene.js")

const SECONDS = 12
const FADE = 0.8
const DARK = 0.82
// How quickly it gets to the mouse. At 7, most of the way is done after 0.3 seconds.
const EASE = 7
// The colours are spread evenly from the middle of a circle to its edge, which is always outside the screen. The
// first few are clear: that is the light.
const COLORS = 24
const CLEAR = 3

/** What is drawn of it: one circle. It does for the actor what a sprite does. */
class Light {
    /** @param {number} radius In the world */
    constructor(radius) {
        this.radius = radius
        this.share = 0
    }

    _colors() {
        return { fillGradientColors: many(COLORS, (index) => color("#04030a", index < CLEAR ? 0 : DARK * this.share)) }
    }

    elements() {
        return [{ type: "oval", action: "fill", fillGradient: "radial", ...this._colors() }]
    }

    draw({ x, y }, _velocity, scale) {
        const { radius } = this
        return [{ frame: { x: (x - radius) * scale, y: (y - radius) * scale, w: 2 * radius * scale, h: 2 * radius * scale }, ...this._colors() }]
    }
}

class Spotlight extends MovingEntity {
    /**
     * @param {{ w: number, h: number }} world
     * @param {Vector} pointer
     */
    constructor({ w, h }, pointer) {
        super()
        this.world = { w, h }
        this.pointer = pointer
        /** @type {any} */
        this.sprite = new Light(1.05 * Math.hypot(w, h))
        this.time = 0
        this.position.copy(new Vector(w / 2, h / 2))
    }

    /** @param {number} delta */
    update(delta) {
        this.time += delta
        this.sprite.share = Math.max(0, Math.min(1, this.time / FADE, (SECONDS - this.time) / FADE))
        const { w, h } = this.world
        // On another screen, the light stays at the edge.
        const goal = new Vector(Math.max(0, Math.min(w, this.pointer.x)), Math.max(0, Math.min(h, this.pointer.y)))
        this.position.add(new Vector().subVectors(goal, this.position).multiplyScalar(Math.min(1, EASE * delta)))
        return this
    }

    isGone() {
        return this.time > SECONDS + 0.2
    }
}

/**
 * @param {{ w: number, h: number }} size
 * @returns {import("../scene.js").Cast}
 */
function spotlight(size) {
    const world = worldOn(size)
    const pointer = new Vector(world.w / 2, world.h / 2)
    return { actors: [new Spotlight(world, pointer)], pointer }
}

module.exports = spotlight
