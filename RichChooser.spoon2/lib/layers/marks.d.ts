declare const _exports: {
    make: typeof make;
    valueOf: typeof valueOf;
    sizeOf: typeof sizeOf;
    colorOf: typeof colorOf;
    boxOf: typeof boxOf;
};
export = _exports;
/** A size of the look by its name, or a number as it is. */
declare const sizeOf: (size: any, look: any) => any;
/** A colour of the look by its name, or a colour as it is. */
declare const colorOf: (color: any, look: any) => any;
/** What a row has for a mark: a field by its name, or what a function makes of the row. */
declare const valueOf: (source: any, row: any) => any;
/** A box of the look with a height. Its corners are never rounder than half of that. */
declare function boxOf(style: any, height: any, look: any): {
    fill: any;
    radius: number;
    border?: any;
    borderWidth?: any;
};
export type Piece = {
    w: number;
    h: number;
    draw: (frame: {
        x: number;
        y: number;
        w: number;
        h: number;
    }) => any[];
};
/**
 * What a mark makes of a row, or of the values for another part.
 * @param {any} mark
 * @param {any} place `row` is what the marks take their values from, `frame` where they go
 * @param {any} context
 * @returns {Piece}
 */
declare const make: (mark: any, place: any, context: any) => Piece;
