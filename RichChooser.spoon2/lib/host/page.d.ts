declare const _exports: {
    createPage: typeof createPage;
    systemAppearance: typeof systemAppearance;
};
export = _exports;
declare const systemAppearance: () => "dark" | "light";
declare function createPage(): {
    /** The width of a text on one line. */
    width: (text: any, font: any) => any;
    /** The picture of the elements, or null when none can be made. */
    pictureOf: (elements: any, size: any) => HSImage | null;
    destroy(): void;
};
