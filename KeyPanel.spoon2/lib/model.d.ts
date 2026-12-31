declare const _exports: {
    createModel: typeof createModel;
};
export = _exports;
/** @param {(part: string, error: unknown) => void} report */
declare function createModel(report: (part: string, error: unknown) => void): {
    state: {
        title: string;
        /** @type {string[]} */
        lines: string[];
        /** @type {any[]} */
        rows: any[];
        /** The key of each row. @type {(string | undefined)[]} */
        keys: (string | undefined)[];
        selected: number;
    };
    readonly row: any;
    /**
     * Takes a new title, new lines or new rows; what is not given stays. The highlighted row
     * stays too, or else its place.
     * @param {{ title?: string, lines?: any[], rows?: any[] }} content
     */
    update({ title, lines, rows }: {
        title?: string;
        lines?: any[];
        rows?: any[];
    }): void;
    /**
     * Highlights a row.
     * @returns {boolean} Whether that changed anything
     */
    select(index: any): boolean;
    /** Whether the highlighted row is this one, or the one that took its place in an update. */
    isHighlighted: (row: any) => boolean;
    /** The place of the row that a key picks, or -1. */
    find: (key: any) => number;
};
