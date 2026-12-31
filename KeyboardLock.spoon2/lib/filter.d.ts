declare const _exports: {
    createFilter: typeof createFilter;
};
export = _exports;
/**
 * @param {string[]} modifiers Those that are held when the lock begins
 * @returns {(event: any) => boolean} Whether an event passes
 */
declare function createFilter(modifiers: string[]): (event: any) => boolean;
