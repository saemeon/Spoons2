export = rooftops;
/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ windows?: () => import("../ledges.js").Frame[] }} options
 * @returns {import("../scene.js").Cast}
 */
declare function rooftops(size: {
    w: number;
    h: number;
}, random: () => number, { windows }: {
    windows?: () => import("../ledges.js").Frame[];
}): import("../scene.js").Cast;
