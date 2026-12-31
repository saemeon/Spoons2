declare const _exports: {
    hear: typeof hear;
    STEP: number;
};
export = _exports;
/**
 * Listens for some seconds. Rejects with what went wrong.
 * @param {number} seconds
 * @returns {Promise<{ at: number, hits: number[], middles: number[] }>} How hard something was hit, a hundred times a second, in all sounds and in the middle ones, and the time of the first number in seconds since 1970
 */
declare function hear(seconds: number): Promise<{
    at: number;
    hits: number[];
    middles: number[];
}>;
