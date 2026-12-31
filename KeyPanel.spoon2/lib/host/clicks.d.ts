declare const _exports: {
    watchClicks: typeof watchClicks;
};
export = _exports;
/**
 * Watches until `release()`. The click still reaches what it was meant for.
 * @param {(x: number, y: number) => void} onClick Gets the point on the screen
 */
declare function watchClicks(onClick: (x: number, y: number) => void): {
    release(): void;
};
