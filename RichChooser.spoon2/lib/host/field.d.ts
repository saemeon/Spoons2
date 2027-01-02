declare const _exports: {
    createField: typeof createField;
};
export = _exports;
export type Events = {
    /**
     * The person typed
     */
    onText: (text: string) => void;
    /**
     * A letter is unfinished, as with Japanese or an accent, or no longer
     */
    onCompose: (on: boolean) => void;
    /**
     * The highlight is on another row
     */
    onHighlight: (index: number) => void;
    /**
     * Return; the field is closed already
     */
    onPick: (index: number) => void;
    /**
     * Return on a row with a checkbox; the field stays open
     */
    onCheck: (index: number) => void;
    /**
     * Escape, or a click elsewhere; the field is closed already
     */
    onDismiss: () => void;
    /**
     * It closed, for whatever reason. Comes before the two above
     */
    onClose: () => void;
};
/**
 * @param {Events} events
 * @param {boolean} [stay] Whether Return leaves it open when there are no rows
 */
declare function createField(events: Events, stay?: boolean): {
    /**
     * Puts the field over a frame drawn by us, with its text where ours would be.
     * @param {{ x: number, y: number, w: number, h: number }} frame Of the text, on the screen
     * @param {any} look
     */
    place(frame: {
        x: number;
        y: number;
        w: number;
        h: number;
    }, look: any): void;
    /** Hands the rows over, so that the arrow keys know them. */
    setRows(rows: any, index: any): void;
    setText(text: any): void;
    /** Moves the highlight as an arrow key would: it is reported. */
    highlight: (index: any) => void;
    /** Picks a row as Return would. One that is not enabled stays unpicked and the field open. */
    pick(index: any): void;
    /** Opens it with a text. */
    show(text?: string): void;
    /** Closes it. Only `onClose` is told. */
    hide(): void;
};
