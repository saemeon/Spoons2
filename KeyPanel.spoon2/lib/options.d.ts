declare const _exports: {
    checkOptions: typeof checkOptions;
    checkContent: typeof checkContent;
};
export = _exports;
/**
 * Throws when an option is unknown or of the wrong type.
 * @param {Record<string, any>} options
 */
declare function checkOptions(options: Record<string, any>): void;
/**
 * Throws when `update()` cannot change one of these.
 * @param {Record<string, any>} content
 */
declare const checkContent: (content: Record<string, any>) => void;
