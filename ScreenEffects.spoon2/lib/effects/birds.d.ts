export = birds;
/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ style?: string }} options
 * @returns {import("../scene.js").Cast}
 */
declare function birds(size: {
    w: number;
    h: number;
}, random: () => number, { style }: {
    style?: string;
}): import("../scene.js").Cast;
