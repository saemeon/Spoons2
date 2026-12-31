// Goes to the middle of the neighbours. The force has always the length 1.

"use strict"

const { Vector } = require("../vector.js")
const { SteeringBehavior } = require("../steering.js")
const { SeekBehavior } = require("./seek.js")

class CohesionBehavior extends SteeringBehavior {
    calculate(vehicle, force) {
        if (!vehicle.neighbors.length) return force
        const middle = new Vector()
        for (const { position } of vehicle.neighbors) middle.add(position)
        middle.divideScalar(vehicle.neighbors.length)
        return new SeekBehavior(middle).calculate(vehicle, force).normalize()
    }
}

exports.CohesionBehavior = CohesionBehavior
