declare const _exports: {
    walk: typeof walk;
    OUT: number;
};
export = _exports;
/**
 * @param {{ w: number, h: number }} size
 * @returns {import("./world.js").Group}
 */
declare function walk({ w }: {
    w: number;
    h: number;
}): import("./world.js").Group;
