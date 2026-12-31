declare const _exports: {
    directions: typeof directions;
};
export = _exports;
export type Direction = {
    x: number;
    y: number;
    inner: boolean;
};
/**
 * @param {string} kind "heart", "ring", "willow" or "ball"
 * @param {() => number} random
 * @returns {Direction[]}
 */
declare function directions(kind: string, random: () => number): Direction[];
