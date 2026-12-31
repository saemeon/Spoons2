declare const _exports: {
    create: typeof create;
    closeAll: typeof closeAll;
};
export = _exports;
/**
 * Makes a chooser. It takes the options of the Spoon's `create()`.
 * @param {Record<string, any>} options
 */
declare function create(options: Record<string, any>): {
    /**
     * Opens the chooser, or does nothing when it is open.
     * @param {string} [text] What stands in the field
     */
    show(text?: string): /*elided*/ any;
    /** Closes the chooser and reports nothing. */
    hide(): /*elided*/ any;
    /** Asks for the rows again, for the text in the field. The highlighted row stays. */
    refresh(): /*elided*/ any;
    /** Puts a text in the field, as if it was typed. */
    setText(text: any): /*elided*/ any;
    /** Highlights a row by its place in the list. */
    select(index: any): /*elided*/ any;
    readonly text: string;
    readonly selected: any;
    readonly isVisible: boolean;
};
/** Closes the chooser that is open. */
declare function closeAll(): void;
