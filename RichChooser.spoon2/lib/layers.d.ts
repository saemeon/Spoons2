declare const _exports: {
    layers: Record<string, Draw>;
    compose: typeof compose;
    onRows: typeof onRows;
    runs: typeof runs;
};
export = _exports;
export type Context = {
    /**
     * The rectangles, from `geometry.measure`
     */
    geometry: any;
    /**
     * `text`, `rows`, `selected`, `hovered`, `hint`, `title`, `footer`, `empty`, `placeholder`, `chips`
     */
    state: any;
    /**
     * Sizes and colours
     */
    look: any;
    /**
     * Measures a text
     */
    width: (text: string, font: object) => number;
    /**
     * Makes the image of an icon
     */
    image: (icon: any) => any;
};
export type Draw = (context: Context) => any[];
/** Splits a label into matched and other parts. */
declare function runs(label: any, positions?: any[]): {
    text: string;
    matched: boolean;
}[];
/**
 * A layer that draws on some rows.
 * @param {(row: any, index: number) => boolean} where Which rows
 * @param {(place: { row: any, index: number, frame: any, selected: boolean, hovered: boolean, starts: boolean }, context: Context) => any[]} draw What to draw on each of them
 */
declare const onRows: (where: (row: any, index: number) => boolean, draw: (place: {
    row: any;
    index: number;
    frame: any;
    selected: boolean;
    hovered: boolean;
    starts: boolean;
}, context: Context) => any[]) => Draw & {
    area: string;
};
/**
 * Draws all layers of a look, one above the other.
 * @param {Context} context
 * @returns {{ elements: any[], buttons: { id: any, frame: any }[] }} The canvas elements, and where the buttons are
 */
declare function compose(context: Context): {
    elements: any[];
    buttons: {
        id: any;
        frame: any;
    }[];
};
