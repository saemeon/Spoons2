export = rocket;
/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {import("../scene.js").Cast}
 */
declare function rocket(size: {
    w: number;
    h: number;
}, random: () => number): import("../scene.js").Cast;
