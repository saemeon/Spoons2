export = dancers;
/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ style?: string, bpm: number }} options
 * @returns {import("../scene.js").Cast}
 */
declare function dancers(size: {
    w: number;
    h: number;
}, random: () => number, { style, bpm }: {
    style?: string;
    bpm: number;
}): import("../scene.js").Cast;
