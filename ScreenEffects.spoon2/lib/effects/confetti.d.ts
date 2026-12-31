export = confetti;
export type Thing = import("../drawing/objects.js").Thing;
/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {import("../timeline.js").Part[]}
 */
declare function confetti({ w, h }: {
    w: number;
    h: number;
}, random: () => number): import("../timeline.js").Part[];
