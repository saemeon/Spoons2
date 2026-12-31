declare const _exports: {
    paletteOf: typeof paletteOf;
    PALETTES: Record<string, Palette>;
};
export = _exports;
export type Palette = {
    grounds: string[];
    ink: string;
    trim: string;
};
/**
 * @param {string} [name]
 * @returns {Palette}
 */
declare function paletteOf(name?: string): Palette;
