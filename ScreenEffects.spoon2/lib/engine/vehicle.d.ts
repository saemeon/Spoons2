export { Vehicle };
import { MovingEntity } from "./moving-entity.js";
import { SteeringManager } from "./steering.js";
declare class Vehicle extends MovingEntity {
    mass: number;
    /** The largest force that steers it */
    maxForce: number;
    steering: SteeringManager;
    /** @type {import("./vector.js").Vector | null} */
    _decided: import("./vector.js").Vector | null;
    constructor();
    /**
     * Decides on the force for the next `update`, but does not move yet. The manager lets all
     * vehicles decide before the first one moves.
     * @param {number} delta
     */
    _decide(delta: number): void;
    /** @param {number} delta */
    update(delta: number): this;
}
