declare const _exports: {
    after: typeof after;
    every: typeof every;
};
export = _exports;
/** @param {number} seconds @param {() => void} run @returns {() => void} */
declare function after(seconds: number, run: () => void): () => void;
/** @param {number} seconds @param {() => void} run @returns {() => void} */
declare function every(seconds: number, run: () => void): () => void;
