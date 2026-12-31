export = horses;
/**
 * @param {{ w: number, h: number }} screen
 * @param {() => number} random
 */
declare function horses(screen: {
    w: number;
    h: number;
}, random: () => number): import("../player.js").Act;
