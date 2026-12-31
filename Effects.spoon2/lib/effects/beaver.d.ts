export = beaver;
/**
 * @param {{ w: number, h: number }} screen
 * @param {() => number} random
 */
declare function beaver(screen: {
    w: number;
    h: number;
}, random: () => number): import("../player.js").Act;
