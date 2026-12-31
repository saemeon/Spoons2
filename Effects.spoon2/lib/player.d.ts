declare const _exports: {
    play: typeof play;
};
export = _exports;
/**
 * Plays an effect once, and removes its canvas afterwards.
 * @param {import("./timeline.js").Part[]} parts
 * @param {{ x: number, y: number, w: number, h: number }} frame Where on the screens
 * @param {() => void} onEnd Called when it is over or was stopped, but not if this function throws
 * @returns {() => void} Stops it at once
 */
declare function play(parts: import("./timeline.js").Part[], frame: {
    x: number;
    y: number;
    w: number;
    h: number;
}, onEnd: () => void): () => void;
