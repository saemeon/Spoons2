export { SteeringBehavior };
export { SteeringManager };
import { Vector } from "./vector.js";
declare class SteeringBehavior {
    active: boolean;
    /** How strong it is beside the others */
    weight: number;
    constructor();
    /**
     * Writes into `force` where the rule pushes the vehicle. To be overridden.
     * @param {import("./vehicle.js").Vehicle} vehicle
     * @param {import("./vector.js").Vector} force Has no length at first
     * @param {number} [delta]
     * @returns {import("./vector.js").Vector} `force`
     */
    calculate(vehicle: import("./vehicle.js").Vehicle, force: import("./vector.js").Vector, delta?: number): import("./vector.js").Vector;
}
declare class SteeringManager {
    vehicle: import("./vehicle.js").Vehicle;
    /** @type {SteeringBehavior[]} */
    behaviors: SteeringBehavior[];
    /** @param {import("./vehicle.js").Vehicle} vehicle */
    constructor(vehicle: import("./vehicle.js").Vehicle);
    /** @param {SteeringBehavior} behavior */
    add(behavior: SteeringBehavior): this;
    /** @param {SteeringBehavior} behavior */
    remove(behavior: SteeringBehavior): this;
    /**
     * Adds the forces up until the maximum of the vehicle is reached. So the behaviours that were
     * added first come first.
     * @param {number} delta
     * @param {import("./vector.js").Vector} result
     */
    calculate(delta: number, result: import("./vector.js").Vector): Vector;
}
