export { AlignmentBehavior };
import { SteeringBehavior } from "../steering.js";
declare class AlignmentBehavior extends SteeringBehavior {
    calculate(vehicle: any, force: any): any;
}
