// Goes to a target at full speed.

"use strict"

const { Vector } = require("../vector.js")
const { SteeringBehavior } = require("../steering.js")

class SeekBehavior extends SteeringBehavior {
    /** @param {import("../vector.js").Vector} target It may move */
    constructor(target = new Vector()) {
        super()
        this.target = target
    }

    calculate(vehicle, force) {
        const wanted = new Vector().subVectors(this.target, vehicle.position).normalize().multiplyScalar(vehicle.maxSpeed)
        return force.subVectors(wanted, vehicle.velocity)
    }
}

exports.SeekBehavior = SeekBehavior
