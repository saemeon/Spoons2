declare const _exports: {
    createPage: typeof createPage;
    systemAppearance: typeof systemAppearance;
};
export = _exports;
declare const systemAppearance: () => "dark" | "light";
declare function createPage(): {
    /** The width of a text on one line. */
    width: (text: any, font: any) => any;
    /** An icon as the picture needs it. */
    icon(image: any): HSImage | undefined;
    /** The picture of the elements, or null when none can be made. */
    pictureOf: (elements: any, size: any) => HSImage | null;
    destroy(): void;
};
