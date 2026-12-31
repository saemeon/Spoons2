declare const _exports: {
    beatIn: typeof beatIn;
};
export = _exports;
/**
 * @param {number[]} hits How hard something is hit, at equal distances in time
 * @param {number[]} middles The same for the middle sounds alone
 * @param {number} step The seconds from one to the next
 * @returns {{ bpm: number, first: number } | null} The beats per minute, and the seconds from the first number to the first beat; or null if there is no clear beat or less than 8 seconds
 */
declare function beatIn(hits: number[], middles: number[], step: number): {
    bpm: number;
    first: number;
} | null;
