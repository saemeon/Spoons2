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
    next: (now: number) => {
        changes: Move[];
        again: number | null;
    };
};
/**
 * What the player plays. It asks `next` with the seconds since the start, and gets the changes
 * that begin now, and when to ask again, or null when it is over.
 *
 * So there is one timer for each act. A timer for each change held Hammerspoon up for half a
 * second when there were 2,500.
 * @typedef {{ seconds: number, curve: import("./timeline.js").Curve, attributes: Map<number, Record<string, any>> }} Move
 * @typedef {{ elements: Record<string, any>[], next: (now: number) => { changes: Move[], again: number | null } }} Act
 */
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
