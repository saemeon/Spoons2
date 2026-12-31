declare const _exports: {
    resolve: typeof resolve;
    themeNames: typeof themeNames;
};
export = _exports;
/** The themes of our own first, then those of VS Code. */
declare const themeNames: (files: any) => {
    name: any;
    type: any;
}[];
/**
 * Puts a layout and a theme together. What they leave open comes from the bases of both.
 * @param {{ layout?: any, theme?: any, layers?: any[] }} options Each a name, or an object that can name another in `extends`; and layers put on top
 * @param {"light" | "dark"} appearance
 * @param {{ extensions: () => string[], read: (path: string) => string | null }} [files] Where the themes for VS Code are
 * @returns {any}
 */
declare function resolve({ layout, theme, layers }: {
    layout?: any;
    theme?: any;
    layers?: any[];
}, appearance: "light" | "dark", files?: {
    extensions: () => string[];
    read: (path: string) => string | null;
}): any;
