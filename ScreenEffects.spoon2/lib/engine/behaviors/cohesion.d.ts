export { CohesionBehavior };
import { SteeringBehavior } from "../steering.js";
declare class CohesionBehavior extends SteeringBehavior {
    calculate(vehicle: any, force: any): any;
}
