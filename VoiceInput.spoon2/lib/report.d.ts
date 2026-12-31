declare const _exports: {
    createGuard: typeof createGuard;
};
export = _exports;
/**
 * Makes a guard. It reports each mistake once, since a display is drawn for each new text.
 * @param {(message: string) => void} [write]
 */
declare function createGuard(write?: (message: string) => void): (part: string, run: () => any) => any;
