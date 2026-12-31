declare const _exports: {
    style: typeof style;
    size: typeof size;
    text: typeof text;
    share: typeof share;
    object: typeof object;
    objects: typeof objects;
    place: typeof place;
};
export = _exports;
/** A size may be anything that has w and h, such as the frame of a screen. */
declare const size: (where: any, given: any) => void;
/**
 * Checks the settings of a ready-made element.
 * @param {"framed" | "text" | "keycap" | "bar" | "row" | "column"} name
 * @param {any} style
 */
declare const style: (name: "framed" | "text" | "keycap" | "bar" | "row" | "column", style: any) => void;
/** @param {string} where @param {any} value */
declare const text: (where: string, value: any) => void;
/** @param {string} what @param {any} value */
declare const share: (what: string, value: any) => void;
/**
 * Checks an object with all of its layers.
 * @param {any} thing
 * @param {string} [where]
 */
declare function object(thing: any, where?: string): void;
/** @param {"row" | "column"} name @param {any} things */
declare function objects(name: "row" | "column", things: any): void;
/** A place, or a matrix. @param {string} where @param {any} at */
declare function place(where: string, at: any): void;
