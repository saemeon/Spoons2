export = protest;
/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ text: string }} options The slogans, with `|` between them
 * @returns {import("../scene.js").Cast}
 */
declare function protest(size: {
    w: number;
    h: number;
}, random: () => number, { text }: {
    text: string;
}): import("../scene.js").Cast;
