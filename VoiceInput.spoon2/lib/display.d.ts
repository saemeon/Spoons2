declare const _exports: {
    colorsFor: typeof colorsFor;
    createDisplay: typeof createDisplay;
};
export = _exports;
/**
 * The colours of a theme as macOS is now, light or dark. Throws for a theme that is not there.
 * @param {any} theme
 */
declare const colorsFor: (theme: any) => Record<string, any>;
/**
 * @param {Record<string, any>} colors
 * @returns {{ show: (state: { phase: string, text: string }) => void, remove: () => void } | null} Null without a screen
 */
declare function createDisplay(colors: Record<string, any>): {
    show: (state: {
        phase: string;
        text: string;
    }) => void;
    remove: () => void;
} | null;
