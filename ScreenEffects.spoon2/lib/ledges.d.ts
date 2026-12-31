declare const _exports: {
    ledges: typeof ledges;
};
export = _exports;
export type Frame = {
    x: number;
    y: number;
    w: number;
    h: number;
};
export type Ledge = {
    left: number;
    right: number;
    y: number;
};
/** @typedef {{ x: number, y: number, w: number, h: number }} Frame */
/** A part of an upper edge that can be seen. @typedef {{ left: number, right: number, y: number }} Ledge */
/**
 * All parts of upper edges that no window in front covers and that are on the screen, the highest first.
 * @param {Frame[]} windows From the front to the back, from the upper left corner of the screen
 * @param {{ w: number, h: number }} size
 * @param {{ wide: number, above: number, below: number }} least How wide a part is, and how far from the upper and the lower edge of the screen
 * @returns {Ledge[]}
 */
declare function ledges(windows: Frame[], { w, h }: {
    w: number;
    h: number;
}, { wide, above, below }: {
    wide: number;
    above: number;
    below: number;
}): Ledge[];
