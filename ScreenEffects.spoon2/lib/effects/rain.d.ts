export = rain;
/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 */
declare function rain(size: {
    w: number;
    h: number;
}, random: () => number): import("../timeline.js").Part[];
