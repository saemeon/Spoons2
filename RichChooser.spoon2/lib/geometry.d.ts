declare const _exports: {
    measure: typeof measure;
    reveal: typeof reveal;
    stack: typeof stack;
    listHeight: typeof listHeight;
    clampScroll: typeof clampScroll;
    canvasSize: typeof canvasSize;
    placeOn: typeof placeOn;
    placeMenu: typeof placeMenu;
    placeOver: typeof placeOver;
    fit: typeof fit;
    step: typeof step;
    pageSize: typeof pageSize;
    at: typeof at;
    inside: typeof inside;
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
 * Stacks the rows and their headings, from 0 down, as if the list had no end. With `columns` in the look they
 * are tiles side by side. A section begins a new line of them, and a row that cannot be picked has a line of
 * its own: it is a message, and would be cut in a tile.
 * @param {any[]} rows
 * @param {any} look
 * @returns {{ rows: { y: number, h: number, top: number, starts: boolean, line: number, column: number, tile: boolean }[], headings: { y: number, h: number, text: string }[], height: number }}
 *   `top` is where the heading above a row's line begins, or the line itself without one; `starts` marks the first row
 *   of a section; `tile` is false for a row as wide as the list
 */
declare function stack(rows: any[], look: any): {
    rows: {
        y: number;
        h: number;
        top: number;
        starts: boolean;
        line: number;
        column: number;
        tile: boolean;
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
 * @param {any} state `rows`, `selected`, `scroll`, `title`, `logo`, `footer`, `empty` and `origin`
 * @param {any} look
 * @param {ReturnType<typeof stack>} [all] The stacked rows, when they are known already
 */
declare function measure(state: any, look: any, all?: ReturnType<typeof stack>): {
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
/** The height of the list on screen. */
declare const listHeight: (all: any, look: any) => number;
/** A scroll position that does not go past the ends. */
declare function clampScroll(scroll: any, content: any, height: any): number;
/**
 * The scroll position that brings a row in sight, moving as little as possible.
 * @param {any} state
 * @param {any} look
 * @param {ReturnType<typeof stack>} [all]
 * @returns {number}
 */
declare function reveal(state: any, look: any, all?: ReturnType<typeof stack>): number;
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
 * Where the canvas goes on a screen: with the panel in the middle, and the panel's top as far down as the look says.
 * @param {any} look
 * @param {Frame} screen
 * @returns {Frame}
 */
declare function placeOn(look: any, screen: Frame): Frame;
/**
 * The look with its width and list cut down to what the screen has room for, and a menu that stays on it.
 * @param {any} look
 * @param {Frame} screen
 */
declare function fit(look: any, screen: Frame): any;
/**
 * Where the menu begins: above the footer at the right, or level with the highlighted row, and moved from
 * there by its `shift`. It never covers the field, unless it is moved there, and stays on the canvas with
 * its shadow; the canvas has the room at the right that it needs. In a short panel it goes past the lower edge, where the canvas has room for the longest list.
 * @param {ReturnType<typeof measure>} places
 * @param {any} look
 * @param {number} height Of the menu
 * @returns {{ x: number, y: number }}
 */
declare function placeMenu({ panel, field, footer, rows }: ReturnType<typeof measure>, look: any, height: number): {
    x: number;
    y: number;
};
/**
 * Where the canvas goes of a chooser that is opened over another one: its panel begins where the menu of
 * actions would, and its lower edge stays there when the rows get fewer.
 * @param {{ places: ReturnType<typeof measure>, look: any, frame: Frame }} below The other one, and its canvas on the screen
 * @param {any} look
 * @param {number} height Of the panel as it opens
 * @returns {Frame}
 */
declare function placeOver({ places, look: other, frame }: {
    places: ReturnType<typeof measure>;
    look: any;
    frame: Frame;
}, look: any, height: number): Frame;
/**
 * The row that an arrow key goes to: up and down to the one above or below, or the last of that line when
 * it is shorter; left and right to the one before or behind, also in another line.
 * @param {ReturnType<typeof stack>} all
 * @param {number} index
 * @param {"up" | "down" | "left" | "right"} arrow
 * @param {boolean} [wrap] Whether it goes on at the other end. Otherwise it stays
 * @returns {number}
 */
declare function step({ rows }: ReturnType<typeof stack>, index: number, arrow: "up" | "down" | "left" | "right", wrap?: boolean): number;
/**
 * How many lines Page Up and Page Down move by.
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
