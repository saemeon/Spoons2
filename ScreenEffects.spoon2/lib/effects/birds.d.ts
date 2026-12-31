export = birds;
/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {import("../scene.js").Cast}
 */
declare function birds(size: {
    w: number;
    h: number;
}, random: () => number): import("../scene.js").Cast;
