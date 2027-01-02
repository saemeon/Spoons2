declare const _exports: {
    drawing: typeof drawing;
};
export = _exports;
/**
 * An icon for the option `drawing` of an SVG. Nothing when Hammerspoon has no image for it.
 * @param {any} icon
 * @param {string} color The colour of a symbol
 * @returns {{ image: string } | undefined}
 */
declare function drawing(icon: any, color: string): {
    image: string;
} | undefined;
