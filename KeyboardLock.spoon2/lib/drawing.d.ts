declare const _exports: {
    frameOn: typeof frameOn;
    draw: typeof draw;
};
export = _exports;
/**
 * The frame of the message, in the middle.
 * @param {{ x: number, y: number, w: number, h: number }} screen
 */
declare function frameOn(screen: {
    x: number;
    y: number;
    w: number;
    h: number;
}): {
    x: number;
    y: number;
    w: number;
    h: number;
};
/**
 * The canvas elements.
 * @param {number} seconds That are left
 * @returns {any[]}
 */
declare function draw(seconds: number): any[];
