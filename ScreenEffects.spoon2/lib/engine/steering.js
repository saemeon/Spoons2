// Steering: rules that each give a force, and what adds them up.

"use strict"

const { Vector } = require("./vector.js")

class SteeringBehavior {
    constructor() {
        this.active = true
        /** How strong it is beside the others */
        this.weight = 1
    }

    /**
     * Writes into `force` where the rule pushes the vehicle. To be overridden.
     * @param {import("./vehicle.js").Vehicle} vehicle
     * @param {import("./vector.js").Vector} force Has no length at first
     * @param {number} [delta]
     * @returns {import("./vector.js").Vector} `force`
     */
    calculate(vehicle, force, delta) {
        return force
    }
}

class SteeringManager {
    /** @param {import("./vehicle.js").Vehicle} vehicle */
    constructor(vehicle) {
        this.vehicle = vehicle
        /** @type {SteeringBehavior[]} */
        this.behaviors = []
    }

    /** @param {SteeringBehavior} behavior */
    add(behavior) {
        this.behaviors.push(behavior)
        return this
    }

    /** @param {SteeringBehavior} behavior */
    remove(behavior) {
        this.behaviors = this.behaviors.filter((each) => each !== behavior)
        return this
    }

    /**
     * Adds the forces up until the maximum of the vehicle is reached. So the behaviours that were
     * added first come first.
     * @param {number} delta
     * @param {import("./vector.js").Vector} result
     */
    calculate(delta, result) {
        result.set(0, 0)
        for (const behavior of this.behaviors) {
            if (!behavior.active) continue
            const left = this.vehicle.maxForce - result.length()
            if (left <= 0) break
            const force = behavior.calculate(this.vehicle, new Vector(), delta).multiplyScalar(behavior.weight)
            if (force.length() > left) force.normalize().multiplyScalar(left)
            result.add(force)
        }
        return result
    }
}

exports.SteeringBehavior = SteeringBehavior
exports.SteeringManager = SteeringManager
