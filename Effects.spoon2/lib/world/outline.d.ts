declare const _exports: {
    smooth: typeof smooth;
    bones: typeof bones;
    radians: typeof radians;
};
export = _exports;
export type Corner = number[];
/** @typedef {number[]} Corner */
declare const radians: (degrees: any) => number;
/**
 * A closed curve through points, as the coordinates of a `segments` element.
 * @param {Corner[]} points
 */
declare function smooth(points: Corner[]): ({
    x: number;
    y: number;
    c1x: number;
    c1y: number;
    c2x: number;
    c2y: number;
} | {
    x: number;
    y: number;
})[];
/**
 * The points of a leg or a tail: from a place along bones, each `[length, degrees, width at its
 * end]`. 0 degrees hangs down, more swings forward.
 * @param {Corner} from
 * @param {number} width
 * @param {number[][]} bones
 * @returns {Corner[]}
 */
declare function bones([x, y]: Corner, width: number, bones: number[][]): Corner[];
