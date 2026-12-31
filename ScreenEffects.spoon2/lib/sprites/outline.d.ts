declare const _exports: {
    smooth: typeof smooth;
    sharp: typeof sharp;
    end: typeof end;
    bones: typeof bones;
    oval: typeof oval;
    lowest: typeof lowest;
    raised: typeof raised;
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
 * An oval, for `smooth`, such as an eye.
 * @param {Corner} middle
 * @param {number} across From its middle to its side
 * @param {number} up From its middle to its top
 * @returns {Corner[]}
 */
declare function oval([x, y]: Corner, across: number, up: number): Corner[];
/** How low the lowest point of some outlines is. @param {Corner[][]} outlines */
declare const lowest: (outlines: Corner[][]) => number;
/**
 * A frame, moved up.
 * @param {Record<string, Corner[]>} frame
 * @param {number} by
 * @returns {Record<string, Corner[]>}
 */
declare const raised: (frame: Record<string, Corner[]>, by: number) => Record<string, Corner[]>;
