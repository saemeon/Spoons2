declare const _exports: {
    label: typeof label;
    beside: typeof beside;
    button: typeof button;
};
export = _exports;
export type Thing = import("./objects.js").Thing;
export type Width = (text: string, font: object) => number;
/** @typedef {import("./objects.js").Thing} Thing */
/** @typedef {(text: string, font: object) => number} Width Measures a text on one line */
/**
 * A short text in a box: a key cap, a badge.
 * @param {string} value
 * @param {any} style `size`, `height`, `padding`, `radius`, `fill`, `border`, `borderWidth`, `color` and `font`
 * @param {Width} width
 * @returns {Thing}
 */
declare function label(value: string, { size, height, padding, color, font, ...style }: any, width: Width): Thing;
/** Some objects side by side as one. @param {Thing[]} things @param {number} gap @returns {Thing} */
declare function beside(things: Thing[], gap: number): Thing;
/**
 * A text with key caps behind it, in a box.
 * @param {string} value
 * @param {string[]} keys
 * @param {any} style As for `label`, with the `gap` before the key caps, and their own style in `keycap`
 * @param {Width} width
 * @returns {Thing}
 */
declare function button(value: string, keys: string[], { size, height, padding, gap, color, font, keycap, ...style }: any, width: Width): Thing;
