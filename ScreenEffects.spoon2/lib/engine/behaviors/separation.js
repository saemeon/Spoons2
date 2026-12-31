// Keeps away from neighbours: the nearer one is, the more.

"use strict"

const { Vector } = require("../vector.js")
const { SteeringBehavior } = require("../steering.js")

class SeparationBehavior extends SteeringBehavior {
    calculate(vehicle, force) {
        for (const { position } of vehicle.neighbors) {
            const away = new Vector().subVectors(vehicle.position, position)
            const distance = away.length() || 0.0001
            force.add(away.normalize().divideScalar(distance))
        }
        return force
    }
}

exports.SeparationBehavior = SeparationBehavior
