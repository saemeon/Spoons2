declare const _exports: {
    play: typeof play;
};
export = _exports;
export type Move = {
    seconds: number;
    curve: import("./timeline.js").Curve;
    attributes: Map<number, Record<string, any>>;
};
export type Act = {
    elements: Record<string, any>[];
    next: (now: number, pointer?: {
        x: number;
        y: number;
    }) => {
        changes: Move[];
        again: number | null;
    };
};
/**
 * Plays an act once, and removes its canvas afterwards.
 * @param {Act} act
 * @param {{ x: number, y: number, w: number, h: number }} frame Where on the screens
 * @param {() => void} onEnd Called when it is over or was stopped, but not if this function throws
 * @returns {() => void} Stops it at once
 */
declare function play(act: Act, frame: {
    x: number;
    y: number;
    w: number;
    h: number;
}, onEnd: () => void): () => void;
