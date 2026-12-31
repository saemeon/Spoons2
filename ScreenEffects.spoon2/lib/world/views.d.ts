declare const _exports: {
    at: typeof at;
};
export = _exports;
export type View = Record<string, import("./outline.js").Corner[]>;
export type Views = ((phase: number) => View) | View[];
/**
 * The points of each limb, by its name.
 * @typedef {Record<string, import("./outline.js").Corner[]>} View
 *
 * Views are a function of the phase, or a list of drawn views, spread evenly over the phases.
 * @typedef {((phase: number) => View) | View[]} Views
 */
/**
 * The view at a phase. Between two views of a list, it is a blend of them, and after the last
 * comes the first again.
 * @param {Views} views
 * @param {number} phase
 * @returns {View}
 */
declare function at(views: Views, phase: number): View;
