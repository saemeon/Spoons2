declare const _exports: {
    nameOf: typeof nameOf;
    layerOf: typeof layerOf;
    elementsOf: typeof elementsOf;
};
export = _exports;
/**
 * How a mistake in a layer names it.
 * @param {string | Function} entry
 * @param {number} index Its place in the look
 */
declare function nameOf(entry: string | Function, index: number): string;
/**
 * The function of a layer. Throws when there is none of that name.
 * @param {string | Function} entry
 * @param {Record<string, any>} layers The layers by name
 * @returns {any}
 */
declare function layerOf(entry: string | Function, layers: Record<string, any>): any;
/**
 * What a layer draws. Throws when that is not a list of elements.
 * @param {(context: any) => any} draw
 * @param {any} context
 * @returns {any[]}
 */
declare function elementsOf(draw: (context: any) => any, context: any): any[];
