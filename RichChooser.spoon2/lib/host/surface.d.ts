declare const _exports: {
    createSurface: typeof createSurface;
};
export = _exports;
/**
 * @param {{ x: number, y: number, w: number, h: number }} frame On the screen
 * @param {(message: string, x: number, y: number) => void} onMouse Gets the point on the canvas
 * @param {boolean} [sharp] Whether the screen has two pixels for a point, as the pictures of texts have. On another
 *   one texts are drawn as texts
 */
declare function createSurface(frame: {
    x: number;
    y: number;
    w: number;
    h: number;
}, onMouse: (message: string, x: number, y: number) => void, sharp?: boolean): {
    readonly frame: {
        x: number;
        y: number;
        w: number;
        h: number;
    };
    width: (text: any, font: any) => any;
    /** Puts it somewhere else on the screen. */
    move(to: any): void;
    /**
     * Draws the panel.
     * @param {any[]} elements
     * @param {boolean} [later] Whether the search field may show a typed letter first. What is drawn
     *   until then takes the place of this, so that fast typing skips panels
     */
    draw(elements: any[], later?: boolean): void;
    show(): void;
    destroy(): void;
};
