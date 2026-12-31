declare const _exports: {
    cloth: typeof cloth;
    lengthFor: typeof lengthFor;
};
export = _exports;
/**
 * How long a cloth for a text is. The width of a sign is a guess, on the wide side.
 * @param {number} count How many signs
 */
declare function lengthFor(count: number): number;
/**
 * @param {number} speed
 * @param {string} text
 * @param {number} length
 * @param {number} size
 * @returns {import("../actors/actor.js").Kind}
 */
declare function cloth(speed: number, text: string, length: number, size: number): import("../actors/actor.js").Kind;
