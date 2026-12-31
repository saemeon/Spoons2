// An entity that moves along its velocity, but not faster than its maximum.

"use strict"

const { Vector } = require("./vector.js")
const { GameEntity } = require("./game-entity.js")

class MovingEntity extends GameEntity {
    constructor() {
        super()
        /** In points per second */
        this.velocity = new Vector()
        this.maxSpeed = 1
        this._direction = new Vector(1, 0)
    }

    /** @param {number} delta */
    update(delta) {
        const speed = this.getSpeed()
        if (speed > this.maxSpeed) this.velocity.multiplyScalar(this.maxSpeed / speed)
        if (this.getSpeed() > 0.0001) this._direction.copy(this.velocity).normalize()
        this.position.add(this.velocity.clone().multiplyScalar(delta))
        return this
    }

    getSpeed() {
        return this.velocity.length()
    }

    /**
     * Writes into `result` where it looks, with the length 1: where it moves, or moved last.
     * @param {import("./vector.js").Vector} result
     */
    getDirection(result) {
        return result.copy(this._direction)
    }
}

exports.MovingEntity = MovingEntity
