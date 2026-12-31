declare const _exports: {
    createPause: typeof createPause;
};
export = _exports;
declare function createPause(): {
    /**
     * @param {string} text All that was heard so far
     * @param {number} now In milliseconds
     */
    hear(text: string, now: number): void;
    /**
     * @param {number} silence In seconds. With 0 it never ends
     * @param {number} now In milliseconds
     */
    isOver(silence: number, now: number): boolean;
};
