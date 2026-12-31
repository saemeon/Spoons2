export = gift;
/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ text: string, type?: string, style?: string }} options The present is one of the emoji in `text`
 * @returns {import("../scene.js").Cast}
 */
declare function gift(size: {
    w: number;
    h: number;
}, random: () => number, { text, type, style }: {
    text: string;
    type?: string;
    style?: string;
}): import("../scene.js").Cast;
