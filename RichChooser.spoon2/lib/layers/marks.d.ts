declare const _exports: {
    kindOf: typeof kindOf;
    sizeOf: typeof sizeOf;
    colorOf: typeof colorOf;
    heightOf: typeof heightOf;
    boxOf: typeof boxOf;
};
export = _exports;
/** A size of the look by its name, or a number as it is. */
declare const sizeOf: (size: any, look: any) => any;
/** A colour of the look by its name, or a colour as it is. */
declare const colorOf: (color: any, look: any) => any;
/** A box of the look with a height. Its corners are never rounder than half of that. */
declare const boxOf: ({ fill, border, borderWidth, radius }: {
    border: any;
    borderWidth: any;
    fill: any;
    radius: any;
}, height: any, look: any) => {
    fill: any;
    radius: number;
    border?: any;
    borderWidth?: any;
};
declare const kindOf: (mark: any) => any;
/** The height of a line that holds a mark. */
declare const heightOf: (mark: any, look: any) => any;
