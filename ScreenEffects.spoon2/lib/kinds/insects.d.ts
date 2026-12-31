declare const _exports: {
    spider: import("../sprites/sprite.js").Look;
    antOf: typeof antOf;
    ladybird: import("../sprites/sprite.js").Look;
    termite: import("../sprites/sprite.js").Look;
};
export = _exports;
export type Corner = import("../sprites/outline.js").Corner;
/**
 * An ant. One that carries something has it before its head.
 * @param {string} [load] The colour of what it carries
 * @returns {import("../sprites/sprite.js").Look}
 */
declare const antOf: (load?: string) => import("../sprites/sprite.js").Look;
