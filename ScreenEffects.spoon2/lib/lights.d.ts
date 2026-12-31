declare const _exports: {
    lights: typeof lights;
};
export = _exports;
export type Part = import("./timeline.js").Part;
/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {number} bpm
 * @param {{ hasBall?: boolean }} [options]
 * @returns {Part[]}
 */
declare function lights({ w, h }: {
    w: number;
    h: number;
}, random: () => number, bpm: number, { hasBall }?: {
    hasBall?: boolean;
}): Part[];
