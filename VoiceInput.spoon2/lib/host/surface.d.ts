declare const _exports: {
    mainScreen: typeof mainScreen;
    createSurface: typeof createSurface;
};
export = _exports;
/** The frame of the main screen, or null when there is none. */
declare const mainScreen: () => HSRect | null;
/** @param {{ x: number, y: number, w: number, h: number }} frame On the screen */
declare function createSurface(frame: {
    x: number;
    y: number;
    w: number;
    h: number;
}): {
    draw(elements: any): void;
    show(): void;
    destroy(): void;
};
