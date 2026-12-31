declare const _exports: {
    readTheme: typeof readTheme;
    themeNames: typeof themeNames;
    contrast: typeof contrast;
};
export = _exports;
/** The contrast of WCAG, from 1 to 21. */
declare const contrast: (a: any, b: any) => number;
/** The themes by the name that VS Code shows, in the order of the alphabet. */
declare function themeNames(files: any): {
    name: any;
    type: any;
}[];
/**
 * Reads a theme, once. It has one set of colours, for dark and for light.
 * @param {string} name The name of a theme, or the path of its file
 * @param {{ extensions: () => string[], read: (path: string) => string | null }} files
 * @returns {Record<string, any> | null} A theme as in themes.js, or null when there is none of that name
 */
declare function readTheme(name: string, files: {
    extensions: () => string[];
    read: (path: string) => string | null;
}): Record<string, any> | null;
