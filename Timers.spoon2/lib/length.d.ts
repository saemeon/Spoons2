declare const _exports: {
    readLength: typeof readLength;
    describeLength: typeof describeLength;
    clock: typeof clock;
    timeOfDay: typeof timeOfDay;
};
export = _exports;
/**
 * Reads "10", "10 min", "1h 30m", "90s", "1:30" or "at 15:30", and the name after it.
 * @param {string} text
 * @param {number} now In milliseconds
 * @returns {{ seconds: number, name: string } | null} null when it does not begin with a length, or
 *   with one of nothing or of more than a week. Without a name, the name is the length.
 */
declare function readLength(text: string, now: number): {
    seconds: number;
    name: string;
} | null;
/** 5400 as "1 h 30 min". */
declare function describeLength(seconds: any): string;
/** 5400 as "1:30:00", 90 as "1:30". */
declare function clock(seconds: any): string;
/** A moment as the time of day, in the Mac's own way of writing it. */
declare const timeOfDay: (at: any) => string;
