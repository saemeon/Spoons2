declare const _exports: {
    lock: typeof lock;
    unlock: typeof unlock;
};
export = _exports;
/**
 * @param {number} seconds
 * @returns {boolean} Whether the keyboard is locked now
 */
declare function lock(seconds: number): boolean;
/** Gives everything back, the keys first. What fails does not stop the rest. */
declare function unlock(): void;
