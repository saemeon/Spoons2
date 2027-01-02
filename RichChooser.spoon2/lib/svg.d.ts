declare const _exports: {
    draw: typeof draw;
    width: typeof width;
};
export = _exports;
/** The width of a text on one line. A letter that is not in the table, such as an emoji, counts as wide as it is high. */
declare const width: (text: any, font: any) => number;
/**
 * `steps` are options that are put over the others, one after the other, each shown for its `seconds`, with `press`, the key that is pressed next, below the panel. `label` says what
 * the picture shows, for those who cannot see it. `drawing` gives the drawing of an icon: a path in a square from 0, 0 with this side, a text, such as an emoji, or an image as a `data:` address. `shadow` draws the shadow of the panel too, and without `caret` nothing blinks.
 * @param {Record<string, any> & { steps?: Record<string, any>[], label?: string, shadow?: boolean, caret?: boolean, drawing?: (icon: any, color: string) => { path?: string, size?: number, text?: string, image?: string } | null | undefined }} given The options of `create()`, `text`, `selected`, and these
 * @param {any} [files] Reads the themes of VS Code
 * @returns {string}
 */
declare function draw({ steps, label, drawing, shadow, caret: hasCaret, ...options }: Record<string, any> & {
    steps?: Record<string, any>[];
    label?: string;
    shadow?: boolean;
    caret?: boolean;
    drawing?: (icon: any, color: string) => {
        path?: string;
        size?: number;
        text?: string;
        image?: string;
    } | null | undefined;
}, files?: any): string;
