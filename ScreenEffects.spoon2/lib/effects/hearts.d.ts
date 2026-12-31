export = hearts;
/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {import("../timeline.js").Part[]}
 */
declare function hearts({ w, h }: {
    w: number;
    h: number;
}, random: () => number): import("../timeline.js").Part[];
