declare const _exports: {
    create: typeof create;
    rest: typeof rest;
};
export = _exports;
/**
 * The part of a completion that is not typed yet.
 * @param {string} text
 * @param {string | null | undefined} completion
 * @returns {string}
 */
declare function rest(text: string, completion: string | null | undefined): string;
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
    /** Asks for the rows again, for the text in the field. */
    refresh(): /*elided*/ any;
    /** Puts a text in the field, as if it was typed. */
    setText(text: any): /*elided*/ any;
    /** Highlights a row by its place in the list. */
    select(index: any): /*elided*/ any;
    readonly text: string;
    readonly selected: never;
    readonly isVisible: boolean;
};
