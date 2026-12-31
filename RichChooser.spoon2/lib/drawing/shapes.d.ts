declare const _exports: {
    box: typeof box;
    inset: typeof inset;
    fill: typeof fill;
    text: typeof text;
    lineHeight: typeof lineHeight;
    oneLine: typeof oneLine;
};
export = _exports;
export type Frame = {
    x: number;
    y: number;
    w: number;
    h: number;
};
/** @typedef {{ x: number, y: number, w: number, h: number }} Frame */
declare const box: (x: any, y: any, w: any, h: any) => {
    x: any;
    y: any;
    w: any;
    h: any;
};
/** A frame with less room at its left and right. */
declare const inset: (frame: any, left: any, right?: any) => {
    x: any;
    y: any;
    w: any;
    h: any;
};
/** A filled rectangle. A list of colours is a gradient from left to right. */
declare const fill: (frame: any, color: any, radius?: number) => {
    type: string;
    action: string;
    frame: any;
    roundedRectRadii: number;
    fillGradient: string;
    fillGradientColors: any[];
} | {
    type: string;
    action: string;
    frame: any;
    roundedRectRadii: number;
    fillColor: any;
};
/** A text without line breaks. It keeps its length, so that places in it stay right. */
declare const oneLine: (value: any) => string;
declare const lineHeight: (size: any) => number;
/** One line of text, centred on the height of `frame`. */
declare function text(value: any, frame: any, size: any, color: any, more?: {}): {
    type: string;
    text: string;
    textSize: any;
    textColor: any;
    textAlignment: string;
    textLineBreak: string;
    frame: {
        x: any;
        y: any;
        w: any;
        h: any;
    };
};
