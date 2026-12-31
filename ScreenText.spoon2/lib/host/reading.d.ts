declare const _exports: {
    text: typeof text;
    codes: typeof codes;
};
export = _exports;
/**
 * @param {string} path
 * @param {{ languages: string[], keepLineBreaks: boolean }} options
 * @returns {Promise<string>} "" when there is none
 */
declare function text(path: string, { languages, keepLineBreaks }: {
    languages: string[];
    keepLineBreaks: boolean;
}): Promise<string>;
/**
 * @param {string} path
 * @returns {Promise<string>} What the QR codes and barcodes say, a line for each; "" without one
 */
declare function codes(path: string): Promise<string>;
