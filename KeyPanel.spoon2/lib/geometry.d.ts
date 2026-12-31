declare const _exports: {
    measure: typeof measure;
    placePart: typeof placePart;
    inside: typeof inside;
    at: typeof at;
};
export = _exports;
export type Frame = {
    x: number;
    y: number;
    w: number;
    h: number;
};
declare const inside: (frame: any, x: any, y: any) => boolean;
/**
 * A part of a tile, such as its icon. It keeps a distance to the left or the right edge, or to
 * both when it has no width of its own.
 * @param {Frame} tile
 * @param {{ left?: number, right?: number, top: number, w?: number, h: number }} part
 * @returns {Frame}
 */
declare function placePart(tile: Frame, { left, right, top, w, h }: {
    left?: number;
    right?: number;
    top: number;
    w?: number;
    h: number;
}): Frame;
/**
 * Works out every rectangle, in the coordinates of the canvas, and where the canvas goes.
 * @param {any} state `title`, `lines`, `rows`, `keys` and `selected`
 * @param {any} look
 * @param {Frame} screen
 */
declare function measure(state: any, look: any, screen: Frame): {
    canvas: {
        x: number;
        y: number;
        w: number;
        h: any;
    };
    panel: {
        x: any;
        y: any;
        w: number;
        h: any;
    };
    title: {
        x: any;
        y: any;
        w: number;
        h: any;
    } | null;
    lines: any;
    tiles: any;
    columns: number;
};
/**
 * The place of the tile at a point, or -1.
 * @param {ReturnType<typeof measure>} places
 * @param {number} x
 * @param {number} y
 * @returns {number}
 */
declare const at: (places: ReturnType<typeof measure>, x: number, y: number) => number;
