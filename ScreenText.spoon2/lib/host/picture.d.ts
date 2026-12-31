declare const _exports: {
    ofArea: typeof ofArea;
    ofScreen: typeof ofScreen;
    stopAll: typeof stopAll;
};
export = _exports;
/**
 * Lets the person draw an area.
 * @template T
 * @param {(path: string) => Promise<T>} read
 * @returns {Promise<T | null>} null after escape, and while another area is being drawn or read
 */
declare function ofArea<T>(read: (path: string) => Promise<T>): Promise<T | null>;
/**
 * Takes the screen with the focused window. `hs.screen.snapshot()` has one pixel for a point, too
 * few for small letters.
 * @template T
 * @param {(path: string) => Promise<T>} read
 * @returns {Promise<T>}
 */
declare function ofScreen<T>(read: (path: string) => Promise<T>): Promise<T>;
/** Ends what runs and deletes its pictures. */
declare function stopAll(): void;
