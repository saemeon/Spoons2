declare const _exports: {
    moments: typeof moments;
};
export = _exports;
/**
 * The times of a clock, in seconds since midnight.
 * @template T
 * @param {Record<string, T>} clock By the time, such as `"17:30"`
 * @returns {{ seconds: number, what: T }[]}
 */
declare function moments<T>(clock: Record<string, T>): {
    seconds: number;
    what: T;
}[];
