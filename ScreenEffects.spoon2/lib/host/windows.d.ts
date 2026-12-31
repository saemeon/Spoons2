declare const _exports: {
    frames: typeof frames;
};
export = _exports;
/**
 * The frames of all windows that can be seen, from the front to the back.
 * @param {{ x: number, y: number }} corner The upper left corner of the screen
 * @returns {import("../ledges.js").Frame[]}
 */
declare function frames(corner: {
    x: number;
    y: number;
}): import("../ledges.js").Frame[];
