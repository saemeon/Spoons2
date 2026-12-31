// Turns to where the neighbours look on average.

"use strict"

const { Vector } = require("../vector.js")
const { SteeringBehavior } = require("../steering.js")

class AlignmentBehavior extends SteeringBehavior {
    calculate(vehicle, force) {
        const neighbors = /** @type {import("../moving-entity.js").MovingEntity[]} */ (vehicle.neighbors)
        if (!neighbors.length) return force
        const average = new Vector()
        for (const neighbor of neighbors) average.add(neighbor.getDirection(new Vector()))
        average.divideScalar(neighbors.length)
        return force.subVectors(average, vehicle.getDirection(new Vector()))
    }
}

exports.AlignmentBehavior = AlignmentBehavior
