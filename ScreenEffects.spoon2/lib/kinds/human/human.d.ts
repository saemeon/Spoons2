declare const _exports: {
    human: typeof human;
    acting: typeof acting;
    bodyOf: typeof bodyOf;
    starOf: typeof starOf;
    BODIES: Record<"child" | "man" | "paper" | "paperStar" | "smallPaper" | "star" | "woman", import("./bodies.js").Body>;
};
export = _exports;
import { BODIES, STYLES, HAIR, TALL, SHAPES } from "./bodies.js";
export type Corner = import("../../sprites/outline.js").Corner;
export type Does = Omit<import("../../actors/actor.js").Doing, "animation"> & {
    gesture?: import("./arms.js").Gesture;
    uses?: import("../things.js").Thing;
    stands?: boolean;
    seconds?: number;
};
/**
 * What someone does, one of them after the other: what of the actor changes (see `Doing` in
 * ../../actors/actor.js), and what can be seen. That is a gesture, or how they use the thing they
 * have. It takes a double step, or `seconds`.
 * @typedef {Omit<import("../../actors/actor.js").Doing, "animation"> & { gesture?: import("./arms.js").Gesture, uses?: import("../things.js").Thing, stands?: boolean, seconds?: number }} Does
 *
 * All that they have is seen in everything they do, so `has` is the thing, and `does` can use it in
 * several ways. One of the police has a uniform.
 * @param {() => number} random
 * @param {{ body: keyof typeof BODIES, has?: import("../things.js").Thing, inUniform?: boolean, does: Record<string, Does> }} options
 * @returns {import("../../actors/actor.js").Kind & { size: number }}
 */
declare function acting(random: () => number, { body: name, has, inUniform, does }: {
    body: keyof typeof BODIES;
    has?: import("../things.js").Thing;
    inUniform?: boolean;
    does: Record<string, Does>;
}): import("../../actors/actor.js").Kind & {
    size: number;
};
/**
 * Someone who walks, and uses a thing or, with `waves`, waves from time to time.
 * @param {() => number} random
 * @param {{ body: keyof typeof BODIES, uses?: import("../things.js").Thing, waves?: boolean, speed: import("../../shapes.js").Range }} options
 */
declare function human(random: () => number, { body, uses, waves, speed }: {
    body: keyof typeof BODIES;
    uses?: import("../things.js").Thing;
    waves?: boolean;
    speed: import("../../shapes.js").Range;
}): import("../../actors/actor.js").Kind & {
    size: number;
};
/** The star of a disco in a style. */
declare const starOf: (style?: string) => "child" | "man" | "paper" | "paperStar" | "smallPaper" | "star" | "woman";
/**
 * Any body of a style.
 * @param {() => number} random
 * @param {string} [style] `"drawn"` or `"paper"`
 * @param {{ isAdult?: boolean }} [options]
 */
declare function bodyOf(random: () => number, style?: string, { isAdult }?: {
    isAdult?: boolean;
}): "child" | "man" | "paper" | "paperStar" | "smallPaper" | "star" | "woman";
