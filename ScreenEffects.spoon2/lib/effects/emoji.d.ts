export = emoji;
/**
 * @param {{ w: number, h: number }} screen
 * @param {() => number} random
 * @param {{ text: string }} options
 */
declare function emoji(screen: {
    w: number;
    h: number;
}, random: () => number, { text }: {
    text: string;
}): import("../timeline.js").Part[];
