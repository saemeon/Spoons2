declare const _exports: {
    createReplacer: typeof createReplacer;
};
export = _exports;
/**
 * Makes the function that replaces. It looks for whole words, and capitals do not matter.
 * @param {Record<string, string>} pairs What is heard, and what is written for it
 * @returns {(text: string) => string}
 */
declare function createReplacer(pairs: Record<string, string>): (text: string) => string;
