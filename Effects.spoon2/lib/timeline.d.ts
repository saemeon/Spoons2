declare const _exports: {
    changes: typeof changes;
    duration: typeof duration;
    act: typeof act;
};
export = _exports;
export type Curve = "linear" | "easeIn" | "easeOut" | "easeInOut";
export type Step = {
    at: number;
    seconds: number;
    curve?: Curve;
    to: Record<string, any>;
};
export type Part = {
    element: Record<string, any>;
    steps: Step[];
};
export type Change = {
    at: number;
    seconds: number;
    curve: Curve;
    attributes: Map<number, Record<string, any>>;
};
/**
 * @typedef {"linear" | "easeIn" | "easeOut" | "easeInOut"} Curve
 *
 * From `at`, for `seconds`, the element goes over to the attributes in `to`. The curve is
 * "easeInOut" if there is none.
 * @typedef {{ at: number, seconds: number, curve?: Curve, to: Record<string, any> }} Step
 *
 * One thing that is drawn: an element of an `hs.canvas` as it is at first, and what happens to it.
 * @typedef {{ element: Record<string, any>, steps: Step[] }} Part
 *
 * `attributes` has the new attributes of each element that changes, by its index.
 * @typedef {{ at: number, seconds: number, curve: Curve, attributes: Map<number, Record<string, any>> }} Change
 */
/**
 * The changes of an effect, in the order in which they start.
 * @param {Part[]} parts
 * @returns {Change[]}
 */
declare function changes(parts: Part[]): Change[];
/**
 * When the last step is over, in seconds.
 * @param {Part[]} parts
 */
declare function duration(parts: Part[]): number;
/**
 * An act that plays the parts of an effect.
 * @param {Part[]} parts
 * @returns {import("./player.js").Act}
 */
declare function act(parts: Part[]): import("./player.js").Act;
