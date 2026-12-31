export = emoji;
/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {string} text
 */
declare function emoji(size: {
    w: number;
    h: number;
}, random: () => number, text: string): import("../timeline.js").Part[];
