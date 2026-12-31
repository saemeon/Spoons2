declare const _exports: {
    colorsOf: typeof colorsOf;
    themeNames: typeof themeNames;
};
export = _exports;
export type Files = {
    extensions: () => string[];
    read: (path: string) => string | null;
};
/**
 * The themes of our own first, then those of VS Code.
 * @param {Files} files
 * @returns {{ name: string, type: "both" | "dark" | "light" }[]}
 */
declare function themeNames(files: Files): {
    name: string;
    type: "both" | "dark" | "light";
}[];
/**
 * The colours of a theme for one appearance. What it leaves open is that of the grey base.
 * @param {any} theme A name, the path of a file, `{ dark, light }`, or an object that can name another in `extends`
 * @param {"light" | "dark"} appearance
 * @param {string} spoon The name that stands before a mistake
 * @param {Files} [files]
 * @returns {{ colors: Record<string, any>, menu: Record<string, any> }} All for a panel, and what differs in a menu
 */
declare function colorsOf(theme: any, appearance: "light" | "dark", spoon: string, files?: Files): {
    colors: Record<string, any>;
    menu: Record<string, any>;
};
