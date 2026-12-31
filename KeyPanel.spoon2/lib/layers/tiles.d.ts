declare const _exports: {
    onTiles: typeof onTiles;
    layers: {
        tiles: (context: any) => any;
        selection: (context: any) => any;
        icons: (context: any) => any;
        keys: (context: any) => any;
        labels: (context: any) => any;
        descriptions: (context: any) => any;
        marks: (context: any) => any;
    };
};
export = _exports;
/**
 * A layer that draws on some tiles.
 * @param {(row: any, index: number) => boolean} where Which rows
 * @param {(tile: any, context: any) => any[]} draw What to draw on each of them
 */
declare function onTiles(where: (row: any, index: number) => boolean, draw: (tile: any, context: any) => any[]): (context: any) => any;
