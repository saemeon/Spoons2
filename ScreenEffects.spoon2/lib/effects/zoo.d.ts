export = zoo;
/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ type?: string }} options
 * @returns {import("../scene.js").Cast}
 */
declare function zoo(size: {
    w: number;
    h: number;
}, random: () => number, { type }: {
    type?: string;
}): import("../scene.js").Cast;
