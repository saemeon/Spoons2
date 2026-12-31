export { MovingEntity };
import { Vector } from "./vector.js";
import { GameEntity } from "./game-entity.js";
declare class MovingEntity extends GameEntity {
    /** In points per second */
    velocity: Vector;
    maxSpeed: number;
    _direction: Vector;
    constructor();
    /** @param {number} delta */
    update(delta: number): this;
    getSpeed(): number;
    /**
     * Writes into `result` where it looks, with the length 1: where it moves, or moved last.
     * @param {import("./vector.js").Vector} result
     */
    getDirection(result: import("./vector.js").Vector): Vector;
}
