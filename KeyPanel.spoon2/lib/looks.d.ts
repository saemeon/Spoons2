declare const _exports: {
    looks: Record<string, any>;
    resolve: typeof resolve;
};
export = _exports;
/**
 * Fills a look in: from what it extends, then from the base, with the colours of one appearance.
 * @param {string | Record<string, any>} look A name, or an object that can name another in `extends`
 * @param {"light" | "dark"} appearance
 * @param {any[]} [more] Layers put on top
 * @returns {any}
 */
declare function resolve(look: string | Record<string, any>, appearance: "light" | "dark", more?: any[]): any;
