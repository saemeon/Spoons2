export = emoji;
/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ text: string }} options
 */
declare function emoji(size: {
    w: number;
    h: number;
}, random: () => number, { text }: {
    text: string;
}): import("../timeline.js").Part[];
