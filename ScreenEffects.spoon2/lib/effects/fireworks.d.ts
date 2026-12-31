export = fireworks;
export type Burst = {
    kind: string;
    at: number;
    place: Point;
    hex: string;
    other: string;
    reach: number;
};
export type Way = (seconds: number) => Point;
export type Part = import("../timeline.js").Part;
export type Point = import("../shapes.js").Point;
/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {Part[]}
 */
declare function fireworks(size: {
    w: number;
    h: number;
}, random: () => number): Part[];
