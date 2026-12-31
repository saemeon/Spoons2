export = beer;
/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {import("../timeline.js").Part[]}
 */
declare function beer({ w, h }: {
    w: number;
    h: number;
}, random: () => number): import("../timeline.js").Part[];
