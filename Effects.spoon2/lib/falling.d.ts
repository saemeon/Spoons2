declare const _exports: {
    falling: typeof falling;
    MARGIN: number;
};
export = _exports;
/**
 * `screens` is over how many screen heights the things are spread at first, and `drift` how far
 * one goes sideways at most, as a share of the width. `make` gives for each thing its element,
 * and `place`, which gives the attributes that put it at a point.
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ count: number, seconds: number, screens: number, drift: number, make: (index: number) => { element: Record<string, any>, place: (point: import("./shapes.js").Point) => Record<string, any> } }} how
 * @returns {import("./timeline.js").Part[]}
 */
declare function falling({ w, h }: {
    w: number;
    h: number;
}, random: () => number, { count, seconds, screens, drift, make }: {
    count: number;
    seconds: number;
    screens: number;
    drift: number;
    make: (index: number) => {
        element: Record<string, any>;
        place: (point: import("./shapes.js").Point) => Record<string, any>;
    };
}): import("./timeline.js").Part[];
