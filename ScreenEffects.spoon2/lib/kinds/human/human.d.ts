declare const _exports: {
    human: typeof human;
    BODIES: Record<"child" | "man" | "woman", import("./bodies.js").Body>;
};
export = _exports;
import { BODIES, HAIR, HEAD, EYE, TORSO } from "./bodies.js";
export type Corner = import("../../sprites/outline.js").Corner;
/**
 * Someone who walks, and uses a thing or, with `waves`, waves from time to time.
 * @param {() => number} random
 * @param {{ body: keyof typeof BODIES, uses?: import("../things.js").Thing, waves?: boolean, speed: import("../../shapes.js").Range }} options
 * @returns {import("../../actors/actor.js").Kind & { size: number }}
 */
declare function human(random: () => number, { body: name, uses, waves, speed }: {
    body: keyof typeof BODIES;
    uses?: import("../things.js").Thing;
    waves?: boolean;
    speed: import("../../shapes.js").Range;
}): import("../../actors/actor.js").Kind & {
    size: number;
};
