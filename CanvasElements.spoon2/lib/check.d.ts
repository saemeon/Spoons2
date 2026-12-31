declare const _exports: {
    style: typeof style;
    size: typeof size;
    text: typeof text;
    alpha: typeof alpha;
    object: typeof object;
    place: typeof place;
};
export = _exports;
/** A size may be anything that has w and h, such as the frame of a screen. */
declare const size: (where: any, given: any) => void;
/**
 * Checks the settings of a ready-made element.
 * @param {"framed" | "line" | "keycap"} name
 * @param {any} style
 */
declare const style: (name: "framed" | "line" | "keycap", style: any) => void;
/** @param {string} where @param {any} value */
declare const text: (where: string, value: any) => void;
/** @param {any} value */
declare const alpha: (value: any) => void;
/**
 * Checks an object with all of its layers.
 * @param {any} thing
 * @param {string} [where]
 */
declare function object(thing: any, where?: string): void;
/** A place, or a matrix. @param {string} where @param {any} at */
declare function place(where: string, at: any): void;
