declare const _exports: {
    measure: typeof measure;
    reveal: typeof reveal;
    canvasSize: typeof canvasSize;
    pageSize: typeof pageSize;
    at: typeof at;
    inside: typeof inside;
    stack: typeof stack;
};
export = _exports;
export type Frame = {
    x: number;
    y: number;
    w: number;
    h: number;
};
/** @typedef {{ x: number, y: number, w: number, h: number }} Frame */
declare const inside: (frame: any, x: any, y: any) => boolean;
/**
 * Stacks the rows and their headings, from 0 down, as if the list had no end.
 * @param {any[]} rows
 * @param {any} look
 * @returns {{ rows: { y: number, h: number, top: number, starts: boolean }[], headings: { y: number, h: number, text: string }[], height: number }}
 *   `top` is where a row's heading begins, or the row itself without one; `starts` marks the first row of a section
 */
declare function stack(rows: any[], look: any): {
    rows: {
        y: number;
        h: number;
        top: number;
        starts: boolean;
    }[];
    headings: {
        y: number;
        h: number;
        text: string;
    }[];
    height: number;
};
/**
 * Works out every rectangle of the panel, in the coordinates of the canvas.
 * @param {any} state `rows`, `selected`, `scroll`, `title`, `footer` and `empty`
 * @param {any} look
 */
declare function measure(state: any, look: any): {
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
            x: any;
            y: number;
            w: number;
            h: any;
        };
        starts: boolean;
        selected: boolean;
        hovered: boolean;
    }[];
    headings: {
        text: string;
        frame: {
            x: any;
            y: number;
            w: number;
            h: any;
        };
    }[];
};
/**
 * The scroll position that brings a row in sight, moving as little as possible.
 * @param {any} state
 * @param {any} look
 * @returns {number}
 */
declare function reveal(state: any, look: any): number;
/**
 * The size of the canvas: the largest the panel can get, so that it never has to be resized.
 * @param {any} look
 * @returns {{ w: number, h: number }}
 */
declare function canvasSize(look: any): {
    w: number;
    h: number;
};
/**
 * How many rows Page Up and Page Down move by.
 * @param {any} look
 * @returns {number}
 */
declare const pageSize: (look: any) => number;
/**
 * What is at a point: a button first, then a row.
 * @param {ReturnType<typeof measure>} geometry
 * @param {{ id: any, frame: Frame }[]} buttons
 * @param {number} x
 * @param {number} y
 * @returns {{ button?: any, row?: number }}
 */
declare function at(geometry: ReturnType<typeof measure>, buttons: {
    id: any;
    frame: Frame;
}[], x: number, y: number): {
    button?: any;
    row?: number;
};
