export = concert;
/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ text: string, style?: string, bpm: number }} options `text` is the name of the band
 * @returns {import("../scene.js").Cast}
 */
declare function concert(size: {
    w: number;
    h: number;
}, random: () => number, { text, style, bpm }: {
    text: string;
    style?: string;
    bpm: number;
}): import("../scene.js").Cast;
