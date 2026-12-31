declare const _exports: {
    create: typeof create;
    closeAll: typeof closeAll;
};
export = _exports;
/**
 * Makes a key panel. It takes the options of the Spoon's `create()`.
 * @param {Record<string, any>} options
 */
declare function create(options: Record<string, any>): {
    /** Opens the panel, or does nothing when it is open. */
    show(): /*elided*/ any;
    /** Closes the panel and reports nothing. */
    hide(): /*elided*/ any;
    /**
     * Gives the keys back and ignores clicks, but stays on the screen: for a chooser or a
     * text prompt, which would not get the keys that the panel has.
     */
    pause(): /*elided*/ any;
    /** Takes the keys again after `pause()`. */
    resume(): /*elided*/ any;
    /**
     * Changes the title, the lines or the rows, also while it is closed. What is not given stays.
     * @param {{ title?: string, lines?: any[], rows?: any[] }} content
     */
    update(content: {
        title?: string;
        lines?: any[];
        rows?: any[];
    }): /*elided*/ any;
    /** Highlights a row by its place in the list. */
    select(index: any): /*elided*/ any;
    readonly selected: any;
    readonly isVisible: boolean;
};
/** Closes the panel that is open. */
declare function closeAll(): void;
