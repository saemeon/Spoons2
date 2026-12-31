declare const _exports: {
    group: typeof group;
};
export = _exports;
export type Range = import("../shapes.js").Range;
export type Kind = import("./actor.js").Kind;
export type Row = {
    kinds: Kind[] | (() => Kind);
    count?: Range;
    first?: Range;
    gap?: Range;
    above?: number;
    height?: Range;
};
/** @typedef {import("../shapes.js").Range} Range */
/** @typedef {import("./actor.js").Kind} Kind */
/**
 * One sort of actors in a group.
 *
 * `kinds` are taken in turn, or it is a function that makes a new one for each. `count` is how many come:
 * a number, or the least and the most.
 * `first` is how far from the edge the first one starts, 170 if it is not given, and `gap` how far each is
 * behind the one before. They go `above` the lower edge, or at a `height`, which is a share of the screen.
 * @typedef {{ kinds: Kind[] | (() => Kind), count?: Range, first?: Range, gap?: Range, above?: number, height?: Range }} Row
 */
/**
 * Lets all rows come from the same side. The row that is listed first is drawn first, behind the others.
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {Row[]} rows
 */
declare function group(size: {
    w: number;
    h: number;
}, random: () => number, rows: Row[]): import("./actor.js").Actor[];
