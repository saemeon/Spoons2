declare const _exports: {
    createGuard: typeof createGuard;
};
export = _exports;
/**
 * Makes a guard. It reports each mistake once until `reset()`, since a layer runs on every draw.
 * @param {string} spoon The name that stands before each message
 * @param {(message: string) => void} [write]
 */
declare function createGuard(spoon: string, write?: (message: string) => void): {
    guard: (part: string, run: () => any, fallback?: any) => any;
    report: (part: string, error: unknown) => void;
    reset: () => void;
};
