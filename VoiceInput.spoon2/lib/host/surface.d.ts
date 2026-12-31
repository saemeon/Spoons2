declare const _exports: {
    appearance: typeof appearance;
    mainScreen: typeof mainScreen;
    createSurface: typeof createSurface;
};
export = _exports;
/** The frame of the main screen, or null when there is none. */
declare const mainScreen: () => HSRect | null;
/** Whether macOS is light or dark now. @returns {"light" | "dark"} */
declare const appearance: () => "light" | "dark";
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
