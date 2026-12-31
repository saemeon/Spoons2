declare const _exports: {
    flock: typeof flock;
    neighbours: typeof neighbours;
};
export = _exports;
export type Animal = import("./animal.js").Animal;
/**
 * How a bird wants to change its speed because of the birds near it, in points per second, per
 * second.
 * @param {Animal} bird
 * @param {Animal[]} others
 */
declare function neighbours(bird: Animal, others: Animal[]): {
    x: number;
    y: number;
};
/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {1 | -1} heading In which direction they come in
 * @returns {import("./world.js").Group}
 */
declare function flock({ w, h }: {
    w: number;
    h: number;
}, random: () => number, heading: 1 | -1): import("./world.js").Group;
