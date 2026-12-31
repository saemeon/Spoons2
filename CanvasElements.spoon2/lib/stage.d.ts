declare const _exports: {
    createStage: typeof createStage;
    roomFor: typeof roomFor;
};
export = _exports;
/** The room that an object needs at each side for its edges and shadows, or the canvas cuts them off. */
declare function roomFor(thing: any): number;
declare function createStage(): {
    /**
     * @param {import("./drawing/objects.js").Thing} thing
     * @param {{ x: number, y: number }} [at]
     */
    show(thing: import("./drawing/objects.js").Thing, at?: {
        x: number;
        y: number;
    }): {
        remove(): void;
    };
    /** The width of a text on one line. */
    width(text: any, font: any): any;
    clear(): void;
};
