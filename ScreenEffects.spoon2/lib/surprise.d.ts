declare const _exports: {
    surprises: typeof surprises;
};
export = _exports;
/**
 * What picks one of some names each time, but never the same one twice in a row.
 * @param {string[]} names At least two
 * @param {() => number} random
 * @returns {() => string}
 */
declare function surprises(names: string[], random: () => number): () => string;
