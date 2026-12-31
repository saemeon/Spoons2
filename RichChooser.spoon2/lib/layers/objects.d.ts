declare const _exports: {
    flat: typeof flat;
    whole: typeof whole;
    changes: typeof changes;
    matrix: typeof matrix;
    shaded: typeof shaded;
    label: typeof label;
    beside: typeof beside;
};
export = _exports;
export type Frame = import("./shapes.js").Frame;
export type Thing = {
    w: number;
    h: number;
    layers: Record<string, any>[];
    shadow?: {
        blur: number;
        color: string;
        x: number;
        y: number;
    };
};
export type Matrix = {
    m11: number;
    m12: number;
    m21: number;
    m22: number;
    tX: number;
    tY: number;
};
/**
 * The elements of an object, to be put among others.
 * @param {Thing} thing
 * @param {{ x: number, y: number } | Matrix} at Where its 0, 0 goes, or a matrix, which can be animated
 * @returns {any[]}
 */
declare function flat({ layers }: Thing, at: {
    x: number;
    y: number;
} | Matrix): any[];
/**
 * The one element that draws an object as a whole, so that it moves and fades as one.
 * @param {Thing} thing
 * @param {any} canvas One that holds the elements of `flat(thing, { x: 0, y: 0 })`
 * @param {Matrix} matrix
 */
declare function whole({ w, h, shadow }: Thing, canvas: any, matrix: Matrix): {
    type: string;
    canvas: any;
    frame: {
        x: any;
        y: any;
        w: any;
        h: any;
    };
    transformation: Matrix;
    withShadow?: boolean | undefined;
    shadow?: {
        blurRadius: number;
        color: string;
        offset: {
            x: number;
            y: number;
        };
    } | undefined;
};
/**
 * What differs in the elements of an object that has changed, such as an outline that waves.
 * @param {any[]} before
 * @param {any[]} after As many elements
 * @returns {[number, string, any][]} The index of an element, a key and its new value
 */
declare function changes(before: any[], after: any[]): [number, string, any][];
/** A place, a size and a direction as a matrix. `facing` -1 mirrors it. */
declare const matrix: ({ x, y, scale, facing }: {
    facing?: number | undefined;
    scale?: number | undefined;
    x: any;
    y: any;
}) => {
    m11: number;
    m12: number;
    m21: number;
    m22: number;
    tX: any;
    tY: any;
};
/**
 * An object with a dark copy of its shapes below it: a shadow with a sharp edge.
 * @param {Thing} thing
 * @param {{ color: string, x: number, y: number }} shade
 * @returns {Thing}
 */
declare function shaded(thing: Thing, { color, x, y }: {
    color: string;
    x: number;
    y: number;
}): Thing;
/**
 * A short text in a box: a key cap, a badge.
 * @param {string} value
 * @param {any} style `size`, `height`, `padding`, `radius`, `fill`, `border`, `borderWidth`, `color` and `font`
 * @param {(text: string, font: object) => number} width Measures a text
 * @returns {Thing}
 */
declare function label(value: string, { size, height, padding, color, font, ...style }: any, width: (text: string, font: object) => number): Thing;
/** Some objects side by side as one. @param {Thing[]} things @param {number} gap @returns {Thing} */
declare function beside(things: Thing[], gap: number): Thing;
