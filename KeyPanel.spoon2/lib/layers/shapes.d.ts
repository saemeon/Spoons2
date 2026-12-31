declare const _exports: {
    box: typeof box;
    inset: typeof inset;
    fill: typeof fill;
    typeface: typeof typeface;
    text: typeof text;
    lineHeight: typeof lineHeight;
    oneLine: typeof oneLine;
    caps: typeof caps;
    runs: typeof runs;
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
/** The design of the system font, for a text that is not in the field. */
declare const typeface: (look: any, design?: any) => {
    textDesign?: undefined;
} | {
    textDesign: any;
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
/** Key caps that end at `right`. Returns them and where they begin. */
declare function caps(keys: any, right: any, frame: any, { look, width }: {
    look: any;
    width: any;
}): {
    elements: ({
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
    } | {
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
    })[];
    left: any;
};
/**
 * Splits a label into matched and other parts. A letter of several code units, such as an emoji,
 * is never cut: it is matched when one of its units is.
 * @param {string} label
 * @param {number[]} [positions]
 * @returns {{ text: string, matched: boolean }[]}
 */
declare function runs(label: string, positions?: number[]): {
    text: string;
    matched: boolean;
}[];
