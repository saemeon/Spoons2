export = termites;
/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {import("../scene.js").Cast}
 */
declare function termites(size: {
    w: number;
    h: number;
}, random: () => number): import("../scene.js").Cast;
