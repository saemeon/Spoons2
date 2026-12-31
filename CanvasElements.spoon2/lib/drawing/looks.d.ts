declare const _exports: {
    chain: typeof chain;
    layoutsOf: typeof layoutsOf;
    merge: typeof merge;
};
export = _exports;
/**
 * What a layout or a theme extends, with the one that the others are put over first.
 * @param {any} first
 * @param {(one: any) => Record<string, any>} find Gives the object, and throws when there is none
 * @param {string} what What a mistake calls it
 */
declare function chain(first: any, find: (one: any) => Record<string, any>, what: string): Record<string, any>[];
/**
 * A layout and all that it extends.
 * @param {string | Record<string, any>} layout A name, or an object
 * @param {Record<string, any>} layouts The layouts by name
 * @param {string} spoon The name that stands before a mistake
 */
declare function layoutsOf(layout: string | Record<string, any>, layouts: Record<string, any>, spoon: string): Record<string, any>[];
/**
 * Puts layouts or themes over each other, the last one on top.
 * @param {any[]} all
 * @param {"light" | "dark"} appearance Colours are one set, or one for light and one for dark
 * @param {string[]} [inner] Settings that are objects, and are put over each other too
 * @returns {any}
 */
declare function merge(all: any[], appearance: "light" | "dark", inner?: string[]): any;
