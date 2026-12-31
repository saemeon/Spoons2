// A moving entity whose velocity is changed by steering behaviours.

"use strict"

const { Vector } = require("./vector.js")
const { MovingEntity } = require("./moving-entity.js")
const { SteeringManager } = require("./steering.js")

class Vehicle extends MovingEntity {
    constructor() {
        super()
        this.mass = 1
        /** The largest force that steers it */
        this.maxForce = 100
        this.steering = new SteeringManager(this)
        /** @type {import("./vector.js").Vector | null} */
        this._decided = null
    }

    /**
     * Decides on the force for the next `update`, but does not move yet. The manager lets all
     * vehicles decide before the first one moves.
     * @param {number} delta
     */
    _decide(delta) {
        this._decided = this.steering.calculate(delta, new Vector())
    }

    /** @param {number} delta */
    update(delta) {
        if (!this._decided) this._decide(delta)
        this.velocity.add(this._decided.multiplyScalar(delta / this.mass))
        this._decided = null
        return super.update(delta)
    }
}

exports.Vehicle = Vehicle
