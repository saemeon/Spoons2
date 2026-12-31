declare const _exports: {
    framed: typeof framed;
    text: typeof text;
    line: typeof line;
    icon: typeof icon;
    keycap: typeof keycap;
    FAINT: number;
    row: typeof row;
    column: typeof column;
    SPARE: number;
};
export = _exports;
export type Thing = import("./objects.js").Thing;
export type Size = {
    w: number;
    h: number;
};
export type Width = (text: string, font: object) => number;
/**
 * Things side by side as one object.
 * @param {Thing[]} things
 * @param {{ gap?: number, align?: "start" | "center" | "end" }} [style] `align` is their place in the height
 */
declare const row: (things: Thing[], { gap, align }?: {
    gap?: number;
    align?: "start" | "center" | "end";
}) => import("./objects.js").Thing;
/**
 * Things one below the other as one object.
 * @param {Thing[]} things
 * @param {{ gap?: number, align?: "start" | "center" | "end" }} [style] `align` is their place in the width
 */
declare const column: (things: Thing[], { gap, align }?: {
    gap?: number;
    align?: "start" | "center" | "end";
}) => import("./objects.js").Thing;
/**
 * A box: a panel with its shadow, a tile, a highlight, the frame around a field. Around an object it
 * is as large as the object and the `padding` at each side.
 * @param {Size | Thing} content
 * @param {{ fill?: any, radius?: number, border?: string | null, borderWidth?: number, shadow?: import("./objects.js").Shadow, padding?: number | { x: number, y: number } }} style
 * @returns {Thing}
 */
declare function framed(content: Size | Thing, { padding, ...style }: {
    fill?: any;
    radius?: number;
    border?: string | null;
    borderWidth?: number;
    shadow?: import("./objects.js").Shadow;
    padding?: number | {
        x: number;
        y: number;
    };
}): Thing;
/**
 * One line of text. It is as wide as it needs, or has the width `w` and is cut off where it does not
 * fit. It is in the middle of the `height`, which is that of a line without one.
 * @param {string} value
 * @param {{ size: number, color: string, w?: number, height?: number, align?: "left" | "center" | "right", font?: object }} style
 * @param {Width} [width] Not needed with a `w`
 * @returns {Thing}
 */
declare function text(value: string, { size, w, height, align, font, ...style }: {
    size: number;
    color: string;
    w?: number;
    height?: number;
    align?: "left" | "center" | "right";
    font?: object;
}, width?: Width): Thing;
/** `text` with its size apart. Only RichChooser uses it, until it takes `text`; it is not in the entry. */
declare const line: (value: any, { w, h }: {
    h: any;
    w: any;
}, style: any) => import("./objects.js").Thing;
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
 * @param {string} value
 * @param {{ size: number, height: number, color: string, w?: number, padding?: number, font?: object, radius?: number, fill?: any, border?: string | null, borderWidth?: number }} style
 * @param {Width} [width]
 * @returns {Thing}
 */
declare function keycap(value: string, { size, height, color, w, padding, font, ...style }: {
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
