declare const _exports: {
    beside: typeof beside;
    button: typeof button;
};
export = _exports;
export type Thing = import("../drawing/objects.js").Thing;
/** @typedef {import("../drawing/objects.js").Thing} Thing */
/** Some objects side by side as one. @param {Thing[]} things @param {number} gap @returns {Thing} */
declare function beside(things: Thing[], gap: number): Thing;
/**
 * An icon, a text and key caps in a box. With only an icon it is at least as wide as high.
 * @param {string} value
 * @param {string[]} keys
 * @param {any} style As for `keycap` in elements.js, with the `gap` between the parts, and the style of the key caps in `keycap`
 * @param {(text: string, font: object) => number} width
 * @param {Thing | null} [picture] The icon
 * @returns {Thing}
 */
declare function button(value: string, keys: string[], { size, height, padding, gap, color, font, keycap, ...style }: any, width: (text: string, font: object) => number, picture?: Thing | null): Thing;
