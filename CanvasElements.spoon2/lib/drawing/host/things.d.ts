declare const _exports: {
    createThings: typeof createThings;
};
export = _exports;
declare function createThings(): {
    /**
     * A canvas for one object.
     * @param {any[]} elements
     * @param {{ w: number, h: number }} size
     */
    add(elements: any[], { w, h }: {
        w: number;
        h: number;
    }): HSCanvas;
    /** Takes over what differs. The canvas around it has to change too, or nothing is drawn anew. */
    change(canvas: any, changes: any): void;
    destroy(): void;
};
