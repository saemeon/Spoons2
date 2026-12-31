declare const _exports: {
    createSurface: typeof createSurface;
};
export = _exports;
/**
 * @param {{ x: number, y: number, w: number, h: number }} frame On the screen
 * @param {(message: string, x: number, y: number) => void} onMouse Gets the point on the canvas
 */
declare function createSurface(frame: {
    x: number;
    y: number;
    w: number;
    h: number;
}, onMouse: (message: string, x: number, y: number) => void): {
    place(to: any): void;
    draw(elements: any): void;
    show(): void;
    destroy(): void;
};
