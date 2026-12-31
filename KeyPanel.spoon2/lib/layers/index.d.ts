declare const _exports: {
    layers: Record<string, any>;
    compose: typeof compose;
    onTiles: (where: (row: any, index: number) => boolean, draw: (tile: any, context: any) => any[]) => (context: any) => any;
};
export = _exports;
export type Context = {
    /**
     * The rectangles, from `geometry.measure`
     */
    places: any;
    /**
     * `title`, `lines`, `rows`, `keys`, `selected`
     */
    state: any;
    /**
     * Sizes and colours
     */
    look: any;
    /**
     * Makes the image of an icon, a symbol in the colour
     */
    image: (icon: any, color?: string) => any;
};
/**
 * Draws all layers of a look, one above the other. A layer that fails is left out.
 * @param {Context} context
 * @param {(part: string, run: () => any, fallback?: any) => any} guard
 * @returns {any[]} The canvas elements
 */
declare function compose(context: Context, guard: (part: string, run: () => any, fallback?: any) => any): any[];
