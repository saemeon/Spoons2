declare const _exports: {
    frameOn: typeof frameOn;
    draw: typeof draw;
};
export = _exports;
/**
 * The frame of the canvas: the panel is in the middle, near the lower edge, with the margin around it.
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
 * The canvas elements: the panel, the dot and the text. The dot is red only while the microphone is on.
 * @param {{ phase: string, text: string }} state
 * @param {Record<string, any>} colors Those of a theme
 * @returns {any[]}
 */
declare function draw({ phase, text: heard }: {
    phase: string;
    text: string;
}, colors: Record<string, any>): any[];
