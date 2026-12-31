export { SeekBehavior };
import { Vector } from "../vector.js";
import { SteeringBehavior } from "../steering.js";
declare class SeekBehavior extends SteeringBehavior {
    target: Vector;
    /** @param {import("../vector.js").Vector} target It may move */
    constructor(target?: import("../vector.js").Vector);
    calculate(vehicle: any, force: any): any;
}
