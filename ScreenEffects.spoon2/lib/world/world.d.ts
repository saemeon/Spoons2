declare const _exports: {
    act: typeof act;
    sizeOn: typeof sizeOn;
    placed: typeof placed;
    move: typeof move;
    LIMIT: number;
    WIDTH: number;
};
export = _exports;
export type Animal = import("./animal.js").Animal;
export type Group = {
    update: (all: Animal[], now: number) => void;
    steer: (animal: Animal, all: Animal[]) => {
        x: number;
        y: number;
    };
    over: (all: Animal[]) => boolean;
};
/** The size of the world on a screen of a size. */
declare function sizeOn({ w, h }: {
    h: any;
    w: any;
}): {
    w: number;
    h: number;
};
/**
 * The matrix that puts an animal at its place, looking along its way.
 * @param {Animal} animal
 * @param {number} scale Points on the screen for one point of the world
 */
declare function placed({ creature, x, y, vx, vy, size, facing }: Animal, scale: number): {
    m11: number;
    m12: number;
    m21: number;
    m22: number;
    tX: number;
    tY: number;
};
/**
 * Moves an animal on by some seconds.
 * @param {Animal} animal
 * @param {{ x: number, y: number }} change
 * @param {number} seconds
 */
declare function move(animal: Animal, change: {
    x: number;
    y: number;
}, seconds: number): void;
/**
 * An act in which animals live until all are gone.
 * @param {Animal[]} all
 * @param {Group} group
 * @param {number} scale
 * @param {() => number} random
 * @returns {import("../player.js").Act}
 */
declare function act(all: Animal[], group: Group, scale: number, random: () => number): import("../player.js").Act;
