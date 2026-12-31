declare const _exports: {
    chain: typeof chain;
    merge: typeof merge;
};
export = _exports;
/**
 * A look and all that it extends, with the one that the others are put over first.
 * @param {string | Record<string, any>} look A name, or an object
 * @param {Record<string, any>} looks The looks by name
 * @param {string} spoon The name that stands before a mistake
 * @returns {any[]}
 */
declare function chain(look: string | Record<string, any>, looks: Record<string, any>, spoon: string): any[];
/**
 * Puts looks over each other, the last one on top.
 * @param {any[]} all
 * @param {"light" | "dark"} appearance Colours are one set, or one for light and one for dark
 * @param {string[]} [inner] Settings that are objects, and are put over each other too
 * @returns {any}
 */
declare function merge(all: any[], appearance: "light" | "dark", inner?: string[]): any;
