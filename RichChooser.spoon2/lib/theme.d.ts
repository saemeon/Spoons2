declare const _exports: {
    lookFromTheme: typeof lookFromTheme;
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
 * Makes a look from a theme.
 * @param {string | { dark: string, light: string }} theme The name of a theme or the path of its file; or two, for dark and light
 * @param {string | Record<string, any>} look What has the sizes and the parts
 * @param {{ extensions: () => string[], read: (path: string) => string | null }} files
 * @returns {Record<string, any>}
 */
declare function lookFromTheme(theme: string | {
    dark: string;
    light: string;
}, look: string | Record<string, any>, files: {
    extensions: () => string[];
    read: (path: string) => string | null;
}): Record<string, any>;
