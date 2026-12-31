export = birds;
/**
 * @param {{ w: number, h: number }} screen
 * @param {() => number} random
 */
declare function birds(screen: {
    w: number;
    h: number;
}, random: () => number): import("../player.js").Act;
