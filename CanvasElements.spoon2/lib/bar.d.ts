declare const _exports: {
    bar: typeof bar;
};
export = _exports;
/**
 * @param {number} value From 0 to 1
 * @param {{ w: number, h: number }} size
 * @param {{ fill: any, track: any, radius?: number }} style
 * @returns {import("./drawing/objects.js").Thing}
 */
declare function bar(value: number, { w, h }: {
    w: number;
    h: number;
}, { fill, track, radius }: {
    fill: any;
    track: any;
    radius?: number;
}): import("./drawing/objects.js").Thing;
