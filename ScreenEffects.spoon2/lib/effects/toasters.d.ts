export = toasters;
/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {import("../scene.js").Cast}
 */
declare function toasters(size: {
    w: number;
    h: number;
}, random: () => number): import("../scene.js").Cast;
