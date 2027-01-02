declare const _exports: {
    createModel: typeof createModel;
    identity: typeof identity;
    rest: typeof rest;
};
export = _exports;
/**
 * The part of a completion that is not typed yet.
 * @param {string} text
 * @param {unknown} completion
 * @returns {string}
 */
declare function rest(text: string, completion: unknown): string;
/** What makes two rows the same one after the rows were asked for again. */
declare const identity: (row: any) => any;
/**
 * @param {any} look
 * @param {{ text?: string, title?: string, logo?: any, placeholder?: string, empty?: string, fieldButtons?: any[], rowKeys?: boolean }} [start]
 */
declare function createModel(look: any, { text, title, logo, placeholder, empty, fieldButtons, rowKeys }?: {
    text?: string;
    title?: string;
    logo?: any;
    placeholder?: string;
    empty?: string;
    fieldButtons?: any[];
    rowKeys?: boolean;
}): {
    state: {
        text: string;
        title: string;
        logo: any;
        placeholder: string;
        fieldButtons: any[];
        rowKeys: boolean;
        empty: string;
        /** @type {any[]} */
        rows: any[];
        selected: number;
        scroll: number;
        /** @type {{ x: number, y: number } | null} */
        origin: {
            x: number;
            y: number;
        } | null;
        hovered: number;
        /** @type {any} */
        hoveredButton: any;
        composing: boolean;
        hint: string;
        /** @type {any[]} */
        chips: any[];
        /** @type {any} */
        footer: any;
    };
    readonly row: any;
    readonly places: {
        header: {
            x: any;
            y: any;
            w: any;
            h: any;
        } | null;
        field: {
            x: any;
            y: any;
            w: any;
            h: any;
        };
        message: {
            x: any;
            y: any;
            w: any;
            h: any;
        } | null;
        list: {
            x: any;
            y: any;
            w: any;
            h: any;
        };
        footer: {
            x: any;
            y: any;
            w: any;
            h: any;
        } | null;
        scroll: number;
        panel: {
            x: any;
            y: any;
            w: any;
            h: number;
        };
        contentHeight: number;
        rows: {
            index: number;
            row: any;
            frame: {
                y: number;
                h: any;
                x: any;
                w: any;
            };
            starts: boolean;
            selected: boolean;
            hovered: boolean;
        }[];
        headings: {
            text: string;
            frame: {
                y: number;
                h: any;
                x: any;
                w: any;
            };
        }[];
    };
    setText(value: any): void;
    /**
     * Takes new rows. The first is highlighted, or with `keep` the one that was before.
     * @param {any[]} rows
     * @param {boolean} [keep]
     */
    setRows(rows: any[], keep?: boolean): void;
    /** The nearest place in the list. */
    clamp: (index: any) => number;
    /** The row that an arrow key goes to. */
    step: (arrow: any, wrap?: boolean) => number;
    /** The row that is a page further. */
    page(direction: any): number;
    /**
     * Highlights a row and brings it in sight.
     * @returns {boolean} Whether that changed anything
     */
    highlight(index: any): boolean;
    /** Scrolls down by some points; the highlight stays. Returns whether anything moved. */
    scrollBy(points: any): boolean;
    /**
     * Notes what the mouse is over. Returns whether that is something else than before.
     * @param {{ row?: number, button?: any }} hit
     */
    hover({ row, button }: {
        row?: number;
        button?: any;
    }): boolean;
    /** Takes what depends on the text and the highlighted row. */
    dress({ completion, chips, footer }: {
        chips: any;
        completion: any;
        footer: any;
    }): void;
};
