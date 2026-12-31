// Balloons rise from the lower edge. One that the mouse touches bursts.

"use strict"

const { Vector, MovingEntity } = require("../engine/index.js")
const { many, between } = require("../shapes.js")
const { worldOn } = require("../scene.js")
const { Sprite } = require("../sprites/sprite.js")
const { balloon } = require("../kinds/balloon.js")

const COUNT = 26
const POPS = 0.35

class Balloon extends MovingEntity {
    /**
     * @param {{ x: number, y: number, speed: number, sways: number }} start
     * @param {Vector} pointer
     * @param {() => number} random
     */
    constructor({ x, y, speed, sways }, pointer, random) {
        super()
        this.sprite = new Sprite(balloon, 1, random)
        this.sprite.play("rise")
        this.middle = x
        this.speed = speed
        this.sways = sways
        this.pointer = pointer
        this.time = between(random, 0, 6)
        this.left = Infinity
        this.position.copy(new Vector(x, y))
    }

    /** @param {number} delta */
    update(delta) {
        this.time += delta
        if (this.left === Infinity) {
            this.position.y -= this.speed * delta
            this.position.x = this.middle + this.sways * Math.sin(this.time)
            if (this.position.distanceTo(this.pointer) < 42 * this.sprite.size) {
                this.left = POPS
                this.sprite.play("pop")
            }
        } else this.left -= delta
        // It is drawn in between two ticks, so the last frame of the burst has to stay.
        if (this.left > 0) this.sprite.update(Math.min(delta, this.left), this.velocity)
        return this
    }

    isGone() {
        return this.left <= 0 || this.position.y < -170
    }
}

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {import("../scene.js").Cast}
 */
function balloons(size, random) {
    const { w, h } = worldOn(size)
    // Far away until the scene knows where the mouse is
    const pointer = new Vector(-1e6, -1e6)
    const actors = many(COUNT, (index) => new Balloon({
        x: w * ((index * 0.618) % 1 * 0.92 + 0.04), y: h + between(random, 80, 1100), speed: between(random, 150, 230), sways: between(random, 12, 34),
    }, pointer, random))
    return { actors, pointer }
}

module.exports = balloons
