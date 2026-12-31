declare const _exports: {
    cloth: typeof cloth;
    lengthFor: typeof lengthFor;
};
export = _exports;
export type Corner = import("../sprites/outline.js").Corner;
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
 * @param {import("./palettes.js").Palette} palette
 * @param {boolean} [isFlying] Whether it is behind a plane
 * @returns {import("../actors/actor.js").Kind}
 */
declare function cloth(speed: number, text: string, length: number, size: number, { grounds, ink, trim }: import("./palettes.js").Palette, isFlying?: boolean): import("../actors/actor.js").Kind;
