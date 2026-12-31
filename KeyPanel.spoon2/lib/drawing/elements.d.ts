declare const _exports: {
    framed: typeof framed;
    line: typeof line;
    icon: typeof icon;
    keycap: typeof keycap;
    FAINT: number;
};
export = _exports;
export type Thing = import("./objects.js").Thing;
export type Size = {
    w: number;
    h: number;
};
export type Width = (text: string, font: object) => number;
/** @typedef {import("./objects.js").Thing} Thing */
/** @typedef {{ w: number, h: number }} Size */
/** @typedef {(text: string, font: object) => number} Width Measures a text on one line */
/**
 * A box: a panel with its shadow, a tile, a highlight, the frame around a field.
 * @param {Size} size
 * @param {{ fill?: any, radius?: number, border?: string | null, borderWidth?: number, shadow?: import("./objects.js").Shadow }} style
 * @returns {Thing}
 */
declare const framed: ({ w, h }: Size, style: {
    fill?: any;
    radius?: number;
    border?: string | null;
    borderWidth?: number;
    shadow?: import("./objects.js").Shadow;
}) => Thing;
/**
 * One line of text, in the middle of the height, and cut off where it does not fit.
 * @param {string} text
 * @param {Size} size
 * @param {{ size: number, color: string, align?: "left" | "center" | "right", font?: object }} style
 * @returns {Thing}
 */
declare const line: (text: string, { w, h }: Size, { align, ...style }: {
    size: number;
    color: string;
    align?: "left" | "center" | "right";
    font?: object;
}) => Thing;
/**
 * An icon.
 * @param {any} image
 * @param {Size} size
 * @param {number} [alpha] How strong it is drawn, such as `FAINT`
 * @returns {Thing}
 */
declare const icon: (image: any, { w, h }: Size, alpha?: number) => Thing;
/**
 * A key cap, or any other short text in a box. It is as wide as its text and the `padding` at both
 * sides, but not narrower than high. With a `w` it has that width, and nothing is measured.
 * @param {string} text
 * @param {{ size: number, height: number, color: string, w?: number, padding?: number, font?: object, radius?: number, fill?: any, border?: string | null, borderWidth?: number }} style
 * @param {Width} [width]
 * @returns {Thing}
 */
declare function keycap(text: string, { size, height, color, w, padding, font, ...style }: {
    size: number;
    height: number;
    color: string;
    w?: number;
    padding?: number;
    font?: object;
    radius?: number;
    fill?: any;
    border?: string | null;
    borderWidth?: number;
}, width?: Width): Thing;
