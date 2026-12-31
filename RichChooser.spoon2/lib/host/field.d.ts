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
     * The highlight is on another row
     */
    onHighlight: (index: number) => void;
    /**
     * Return; the field is closed already
     */
    onPick: (index: number) => void;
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
 * @typedef {object} Events
 * @property {(text: string) => void} onText The person typed
 * @property {(index: number) => void} onHighlight The highlight is on another row
 * @property {(index: number) => void} onPick Return; the field is closed already
 * @property {() => void} onDismiss Escape, or a click elsewhere; the field is closed already
 * @property {() => void} onClose It closed, for whatever reason. Comes before the two above
 */
/** @param {Events} events */
declare function createField(events: Events): {
    /**
     * Puts the field over a frame drawn by us, with its text where ours would be.
     * @param {{ x: number, y: number, w: number, h: number }} frame On the screen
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
    /**
     * Opens it with a text. The native field selects a text that it has when it opens, and the
     * next key would replace it. So it opens empty and gets the text right after.
     */
    show(text?: string): void;
    /** Closes it. Only `onClose` is told. */
    hide(): void;
};
