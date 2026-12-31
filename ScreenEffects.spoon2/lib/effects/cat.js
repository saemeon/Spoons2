// A cat runs after the mouse, and sits down beside it when it has got there. After a while it goes home.

"use strict"

const { Vector, GameEntity } = require("../engine/index.js")
const { worldOn } = require("../scene.js")
const { crossing } = require("../actors/crossing.js")
const kind = require("../kinds/cat.js")

const SECONDS = 24
// It sits down when it is so near, and gets up when the mouse is so far.
const NEAR = 60
const FAR = 120
// It stays so far inside the screen, and has the mouse at its paws.
const EDGE = 70
const PAWS = 26

/** Tells the cat where the mouse is. It cannot be seen. */
class Hunt extends GameEntity {
    /**
     * @param {import("../actors/actor.js").Actor} cat
     * @param {Vector} pointer
     * @param {{ w: number, h: number }} world
     */
    constructor(cat, pointer, world) {
        super()
        // Far away, so that nobody takes it for a neighbour
        this.position.copy(new Vector(-1e9, -1e9))
        this.cat = cat
        this.pointer = pointer
        this.world = world
        this.left = SECONDS
    }

    /** @param {number} delta */
    update(delta) {
        const { cat, pointer, world: { w, h } } = this
        if (this.left <= 0) return this
        this.left -= delta
        if (this.left <= 0) {
            const isLeft = cat.position.x < w / 2
            cat.target.copy(new Vector(isLeft ? -100000 : 100000, cat.position.y))
            this.sendMessage(cat, "home")
            return this
        }
        cat.target.copy(new Vector(Math.max(EDGE, Math.min(w - EDGE, pointer.x)), Math.max(2 * EDGE, Math.min(h - 8, pointer.y + PAWS))))
        const way = cat.position.distanceTo(cat.target)
        if (way < NEAR) this.sendMessage(cat, "near")
        if (way > FAR) this.sendMessage(cat, "far")
        return this
    }
}

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {import("../scene.js").Cast}
 */
function cat(size, random) {
    const world = worldOn(size)
    const facing = random() < 0.5 ? 1 : -1
    // In the middle until the scene knows where the mouse is
    const pointer = new Vector(world.w / 2, world.h / 2)
    const it = crossing(kind, { x: facing > 0 ? -160 : world.w + 160, y: world.h - 20, facing }, random)
    return { actors: [it], others: [new Hunt(it, pointer, world)], pointer }
}

module.exports = cat
