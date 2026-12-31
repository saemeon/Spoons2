declare const _exports: {
    words: typeof words;
    board: typeof board;
    glyph: typeof glyph;
    glyphScale: typeof glyphScale;
    LETTERS: {
        textWeight: string;
        textDesign: string;
    };
    ROOM: number;
};
export = _exports;
export type Thing = import("../drawing/objects.js").Thing;
/**
 * A line of text in the middle of a width.
 * @param {string} text
 * @param {{ size: number, w: number, color: string }} style
 * @returns {Thing}
 */
declare const words: (text: string, { size, w, color }: {
    size: number;
    w: number;
    color: string;
}) => Thing;
/**
 * A board with a rim and a text on it.
 * @param {string} text
 * @param {{ w: number, h: number, radius: number, ground: string, rim?: string, width?: number, size: number, ink: string }} style `width` is that of the rim
 * @returns {Thing}
 */
declare function board(text: string, { w, h, radius, ground, rim, width, size, ink }: {
    w: number;
    h: number;
    radius: number;
    ground: string;
    rim?: string;
    width?: number;
    size: number;
    ink: string;
}): Thing;
/**
 * An emoji.
 * @param {string} text
 * @returns {Thing}
 */
declare const glyph: (text: string) => Thing;
/** How much larger or smaller `glyph` has to be for a size. */
declare const glyphScale: (size: any) => number;
