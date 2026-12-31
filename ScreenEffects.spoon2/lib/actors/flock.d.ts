export { flock };
import { Vector, GameEntity, SeparationBehavior, AlignmentBehavior, CohesionBehavior, SeekBehavior, FleeBehavior } from "../engine/index.js";
export type Actor = import("./actor.js").Actor;
/** The way of a flock. It cannot be seen; it moves the target when the flock has reached it. */
declare class Route extends GameEntity {
    members: import("./actor.js").Actor[];
    target: Vector;
    places: Vector[];
    waited: number;
    /**
     * @param {Actor[]} members
     * @param {import("../engine/index.js").Vector} target The target of all members
     * @param {import("../engine/index.js").Vector[]} places The last one is far out of sight
     */
    constructor(members: Actor[], target: import("../engine/index.js").Vector, places: import("../engine/index.js").Vector[]);
    /** @param {number} delta */
    update(delta: number): this;
}
/**
 * Lets actors fly together along some places.
 * @param {Actor[]} members They all have `target` as their target
 * @param {import("../engine/index.js").Vector} target
 * @param {import("../engine/index.js").Vector[]} places
 * @param {import("../engine/index.js").Vector} pointer Where the mouse is
 * @returns {Route} It has to be in the scene too
 */
declare function flock(members: Actor[], target: import("../engine/index.js").Vector, places: import("../engine/index.js").Vector[], pointer: import("../engine/index.js").Vector): Route;
