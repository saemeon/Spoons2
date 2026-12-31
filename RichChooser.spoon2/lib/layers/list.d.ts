declare const _exports: {
    onRows: typeof onRows;
    layers: {
        headings: any;
        hover: any;
        selection: any;
        separators: any;
        sectionNames: any;
        icons: any;
        labels: any;
        accessories: any;
        scrollbar: any;
    };
};
export = _exports;
/**
 * A layer that draws on some rows.
 * @param {(row: any, index: number) => boolean} where Which rows
 * @param {(place: any, context: any) => any[]} draw What to draw on each of them
 */
declare function onRows(where: (row: any, index: number) => boolean, draw: (place: any, context: any) => any[]): any;
