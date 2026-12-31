declare const _exports: {
    watchWheel: typeof watchWheel;
};
export = _exports;
/**
 * Watches until `release()`. An event counts lines, and macOS takes a line for about 10 points.
 * @param {(points: number, x: number, y: number) => void} onWheel How far down to scroll, and where the mouse is on the screen
 * @param {number} [line] The points of a line
 */
declare function watchWheel(onWheel: (points: number, x: number, y: number) => void, line?: number): {
    release(): void;
};
