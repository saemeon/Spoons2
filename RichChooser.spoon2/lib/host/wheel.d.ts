declare const _exports: {
    watchWheel: typeof watchWheel;
};
export = _exports;
/**
 * Watches until `release()`.
 * @param {(points: number, x: number, y: number) => void} onWheel How far down to scroll, and where the mouse is on the screen
 */
declare function watchWheel(onWheel: (points: number, x: number, y: number) => void): {
    release(): void;
};
