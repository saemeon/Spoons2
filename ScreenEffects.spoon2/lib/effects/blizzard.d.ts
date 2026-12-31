export = blizzard;
/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ windows?: () => import("../ledges.js").Frame[] }} options
 * @returns {import("../timeline.js").Part[]}
 */
declare function blizzard(size: {
    w: number;
    h: number;
}, random: () => number, { windows }: {
    windows?: () => import("../ledges.js").Frame[];
}): import("../timeline.js").Part[];
