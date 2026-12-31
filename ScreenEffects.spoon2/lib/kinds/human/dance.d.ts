declare const _exports: {
    MOVES: {
        disco: {
            gesture: import("./arms.js").Gesture;
            beats: number;
        };
        kick: {
            gesture: import("./arms.js").Gesture;
            beats: number;
        };
        spin: {
            gesture: import("./arms.js").Gesture;
            beats: number;
        };
        jump: {
            gesture: import("./arms.js").Gesture;
            beats: number;
        };
        step: {
            gesture: import("./arms.js").Gesture;
            beats: number;
        };
        sway: {
            gesture: import("./arms.js").Gesture;
            beats: number;
        };
        pump: {
            gesture: import("./arms.js").Gesture;
            beats: number;
        };
        twist: {
            gesture: import("./arms.js").Gesture;
            beats: number;
        };
    };
    dance: typeof dance;
    anyMoves: typeof anyMoves;
};
export = _exports;
export type Move = {
    gesture: import("./arms.js").Gesture;
    beats: number;
};
/** A move and how many beats a round of it takes. @typedef {{ gesture: import("./arms.js").Gesture, beats: number }} Move */
/** @satisfies {Record<string, Move>} */
declare const MOVES: {
    disco: {
        gesture: import("./arms.js").Gesture;
        beats: number;
    };
    kick: {
        gesture: import("./arms.js").Gesture;
        beats: number;
    };
    spin: {
        gesture: import("./arms.js").Gesture;
        beats: number;
    };
    jump: {
        gesture: import("./arms.js").Gesture;
        beats: number;
    };
    step: {
        gesture: import("./arms.js").Gesture;
        beats: number;
    };
    sway: {
        gesture: import("./arms.js").Gesture;
        beats: number;
    };
    pump: {
        gesture: import("./arms.js").Gesture;
        beats: number;
    };
    twist: {
        gesture: import("./arms.js").Gesture;
        beats: number;
    };
};
export type MoveName = keyof typeof MOVES;
/** @typedef {keyof typeof MOVES} MoveName */
/**
 * One move after the other.
 * @param {MoveName[]} names
 * @returns {Move}
 */
declare function dance(names: MoveName[]): Move;
/**
 * Some moves for a number of beats, that has to be a multiple of 4. Each is done for 4 beats, and never
 * twice in a row.
 * @param {() => number} random
 * @param {number} beats
 * @returns {MoveName[]}
 */
declare function anyMoves(random: () => number, beats: number): MoveName[];
