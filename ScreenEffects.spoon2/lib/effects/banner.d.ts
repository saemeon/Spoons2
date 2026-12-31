export = banner;
/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ text: string, type?: string }} options
 * @returns {import("../scene.js").Cast}
 */
declare function banner(size: {
    w: number;
    h: number;
}, random: () => number, { text, type }: {
    text: string;
    type?: string;
}): import("../scene.js").Cast;
