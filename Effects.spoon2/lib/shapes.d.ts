declare const _exports: {
    COLORS: string[];
    many: typeof many;
    between: typeof between;
    color: typeof color;
    box: typeof box;
    around: typeof around;
    drop: typeof drop;
};
export = _exports;
export type Point = {
    x: number;
    y: number;
};
/**
 * A list of `count` things, each made from its index.
 * @template T
 * @param {number} count
 * @param {(index: number) => T} make
 * @returns {T[]}
 */
declare function many<T>(count: number, make: (index: number) => T): T[];
/** A random number from `low` to `high`. */
declare function between(random: any, low: any, high: any): any;
declare function color(hex: any, alpha: any): {
    hex: any;
    alpha: any;
};
/** A frame with its upper left corner at a point. */
declare function box({ x, y }: {
    x: any;
    y: any;
}, w: any, h?: any): {
    x: any;
    y: any;
    w: any;
    h: any;
};
/** A square frame with its middle at a point. */
declare function around({ x, y }: {
    x: any;
    y: any;
}, size: any): {
    x: number;
    y: number;
    w: any;
    h: any;
};
/** A drop of rain as a line. `x` is where its path crosses the upper edge of the screen, so all drops fall along the same slant. */
declare function drop(x: any, y: any, length: any): {
    coordinates: {
        x: number;
        y: any;
    }[];
};
