export = snow;
/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 */
declare function snow(size: {
    w: number;
    h: number;
}, random: () => number): import("../timeline.js").Part[];
