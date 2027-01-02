declare const _exports: {
    layers: Record<string, any>;
    compose: typeof compose;
    placeText: typeof placeText;
    typed: typeof typed;
    onRows: (where: (row: any, index: number) => boolean, draw: (place: any, context: any) => any[]) => any;
};
export = _exports;
export type Context = {
    /**
     * The rectangles, from `geometry.measure`
     */
    geometry: any;
    /**
     * `text`, `composing`, `rows`, `selected`, `hovered`, `hint`, `title`, `logo`, `footer`, `empty`, `placeholder`, `chips`, `fieldButtons`
     */
    state: any;
    /**
     * Sizes and colours
     */
    look: any;
    /**
     * Measures a text on one line
     */
    width: (text: string, font: object) => number;
    /**
     * Makes the image of an icon. A symbol gets the colour, without one that of the text
     */
    image: (icon: any, color?: string) => any;
    /**
     * What is beside the text of the field, and where the text is. `compose` puts it there
     */
    fieldLine?: () => {
        found: any[];
        text: any;
    };
    /**
     * Keeps a mistake to the part it is in. `compose` puts it there
     */
    guard?: (part: string, run: () => any, fallback?: any) => any;
};
/** Where the text of the search field goes, for the native field. */
declare const placeText: (given: any, guard: any) => any;
/** The text of the search field, for when no native field shows it. */
declare function typed(given: any, guard: any): any[];
/**
 * Draws all layers of a look, one above the other. A layer that fails is left out.
 * @param {Context} given
 * @param {(part: string, run: () => any, fallback?: any) => any} guard
 * @returns {{ elements: any[], buttons: { id: any, frame: any }[] }} The canvas elements, and where the buttons are
 */
declare function compose(given: Context, guard: (part: string, run: () => any, fallback?: any) => any): {
    elements: any[];
    buttons: {
        id: any;
        frame: any;
    }[];
};
