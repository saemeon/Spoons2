declare const _exports: {
    frameOn: typeof frameOn;
    draw: typeof draw;
};
export = _exports;
/**
 * The frame of the display: in the middle, near the lower edge.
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
 * The canvas elements. The dot is red only while the microphone is on.
 * @param {{ phase: string, text: string }} state
 * @returns {any[]}
 */
declare function draw({ phase, text }: {
    phase: string;
    text: string;
}): any[];
