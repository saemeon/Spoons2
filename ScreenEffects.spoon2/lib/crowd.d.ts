declare const _exports: {
    crowd: typeof crowd;
};
export = _exports;
/**
 * Each half comes from its side, looks to the middle, and goes back.
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ style?: string, bpm: number, moves: import("./kinds/human/dance.js").MoveName[] }} options Each one does one of the moves
 */
declare function crowd(size: {
    w: number;
    h: number;
}, random: () => number, { style, bpm, moves }: {
    style?: string;
    bpm: number;
    moves: import("./kinds/human/dance.js").MoveName[];
}): import("./actors/actor.js").Actor[];
