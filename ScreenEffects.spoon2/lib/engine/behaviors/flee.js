// Goes away from a target at full speed, if it is nearer than the panic distance.

"use strict"

const { Vector } = require("../vector.js")
const { SteeringBehavior } = require("../steering.js")

class FleeBehavior extends SteeringBehavior {
    /**
     * @param {import("../vector.js").Vector} target It may move
     * @param {number} panicDistance
     */
    constructor(target = new Vector(), panicDistance = 10) {
        super()
        this.target = target
        this.panicDistance = panicDistance
    }

    calculate(vehicle, force) {
        if (vehicle.position.distanceTo(this.target) > this.panicDistance) return force
        const wanted = new Vector().subVectors(vehicle.position, this.target).normalize().multiplyScalar(vehicle.maxSpeed)
        return force.subVectors(wanted, vehicle.velocity)
    }
}

exports.FleeBehavior = FleeBehavior
