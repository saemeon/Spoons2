export { FleeBehavior };
import { Vector } from "../vector.js";
import { SteeringBehavior } from "../steering.js";
declare class FleeBehavior extends SteeringBehavior {
    target: Vector;
    panicDistance: number;
    /**
     * @param {import("../vector.js").Vector} target It may move
     * @param {number} panicDistance
     */
    constructor(target?: import("../vector.js").Vector, panicDistance?: number);
    calculate(vehicle: any, force: any): any;
}
