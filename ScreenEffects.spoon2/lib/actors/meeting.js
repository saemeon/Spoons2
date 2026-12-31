// A rule between things: when one comes near another, both get a message. What they do then is
// their own matter.

"use strict"

const { Vector, GameEntity } = require("../engine/index.js")

class Meeting extends GameEntity {
    /**
     * @param {import("./actor.js").Actor[] | import("../engine/index.js").GameEntity[]} ones
     * @param {import("./actor.js").Actor[]} others
     * @param {{ message: string, within: number, at?: { x: number, y: number } }} rule `at` is the
     *     place on the other that counts, ahead of its feet and down from them
     */
    constructor(ones, others, { message, within, at = { x: 0, y: 0 } }) {
        super()
        // Far away, so that nobody takes it for a neighbour
        this.position.copy(new Vector(-1e9, -1e9))
        this.ones = ones
        this.others = others
        this.message = message
        this.within = within
        this.at = at
        /** @type {Set<string>} The pairs that are near now. They get no second message until they part. */
        this.near = new Set()
    }

    update() {
        this.ones.forEach((one, index) => this.others.forEach((other, place) => {
            const pair = `${index} ${place}`
            const spot = new Vector(other.position.x + other.sprite.facing * this.at.x, other.position.y + this.at.y)
            if (one.position.distanceTo(spot) > this.within) {
                this.near.delete(pair)
            } else if (!this.near.has(pair)) {
                this.near.add(pair)
                one.sendMessage(other, this.message)
                other.sendMessage(one, this.message)
            }
        }))
        return this
    }
}

exports.Meeting = Meeting
