export = thunder;
export type Strike = {
    at: number;
    x: number;
    bottom: number;
    size: number;
    flash: number;
};
export type Part = import("../timeline.js").Part;
export type Step = import("../timeline.js").Step;
export type Point = import("../shapes.js").Point;
/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {Part[]}
 */
declare function thunder(size: {
    w: number;
    h: number;
}, random: () => number): Part[];
