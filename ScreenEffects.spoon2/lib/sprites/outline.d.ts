declare const _exports: {
    smooth: typeof smooth;
    sharp: typeof sharp;
    end: typeof end;
    bones: typeof bones;
    board: typeof board;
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
 * A closed line with corners through points.
 * @param {Corner[]} points
 */
declare function sharp(points: Corner[]): {
    x: number;
    y: number;
}[];
/**
 * The points of a leg or a tail: from a place along bones, each `[length, degrees, width at its
 * end]`. 0 degrees hangs down, more swings forward.
 * @param {Corner} from
 * @param {number} width
 * @param {number[][]} bones
 * @returns {Corner[]}
 */
declare function bones([x, y]: Corner, width: number, bones: number[][]): Corner[];
/**
 * Where the last of some bones ends, such as a hand.
 * @param {Corner} from
 * @param {[number, number, number][]} bones As for `bones`
 * @returns {Corner}
 */
declare function end(from: Corner, bones: [number, number, number][]): Corner;
/**
 * A board with round corners around a point, turned to the right by some degrees.
 * @param {Corner} middle
 * @param {number} w
 * @param {number} h
 * @param {number} radius
 * @param {number} [degrees]
 * @returns {Corner[]}
 */
declare function board([x, y]: Corner, w: number, h: number, radius: number, degrees?: number): Corner[];
