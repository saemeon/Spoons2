declare const _exports: {
    finishOf: typeof finishOf;
    confetti: import("../sprites/sprite.js").Look;
};
export = _exports;
export type Corner = import("../sprites/outline.js").Corner;
/**
 * @param {number} count How many run
 * @returns {import("../sprites/sprite.js").Look & { height: number }}
 */
declare function finishOf(count: number): import("../sprites/sprite.js").Look & {
    height: number;
};
