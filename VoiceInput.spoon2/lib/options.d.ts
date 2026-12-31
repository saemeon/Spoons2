declare const _exports: {
    readOptions: typeof readOptions;
};
export = _exports;
/**
 * Gives the options with the defaults filled in. Throws when one is unknown or of the wrong type.
 * @param {Record<string, any>} given
 * @returns {Record<string, any>}
 */
declare function readOptions(given: Record<string, any>): Record<string, any>;
