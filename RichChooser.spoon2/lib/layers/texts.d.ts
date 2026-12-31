declare const _exports: {
    typeface: typeof typeface;
    runs: typeof runs;
};
export = _exports;
/** The design of the system font, for a text that is not in the field. */
declare const typeface: (look: any, design?: any) => {
    textDesign?: undefined;
} | {
    textDesign: any;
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
