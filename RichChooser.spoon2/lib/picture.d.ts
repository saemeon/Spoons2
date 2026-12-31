declare const _exports: {
    draw: typeof draw;
};
export = _exports;
/**
 * @param {Record<string, any>} given The options of `create()`, and `text` for what is in the search field
 * @returns {HSImage | null}
 */
declare function draw({ text, ...options }: Record<string, any>): HSImage | null;
