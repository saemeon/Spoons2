declare const _exports: {
    onAway: typeof onAway;
};
export = _exports;
/** @param {() => void} run @returns {() => void} Stops watching */
declare function onAway(run: () => void): () => void;
