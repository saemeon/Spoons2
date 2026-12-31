export { SeparationBehavior };
import { SteeringBehavior } from "../steering.js";
declare class SeparationBehavior extends SteeringBehavior {
    calculate(vehicle: any, force: any): any;
}
