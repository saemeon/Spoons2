declare const _exports: {
    bunting: typeof bunting;
    lengthFor: typeof lengthFor;
};
export = _exports;
export type Corner = import("../sprites/outline.js").Corner;
/**
 * How long the string is for some signs. It has a flag without a letter at each end.
 * @param {number} count
 */
declare function lengthFor(count: number): number;
/**
 * @param {number} speed
 * @param {string[]} letters From the left. A space is a flag without a letter.
 * @param {1 | -1} facing Where it goes, so that it reads from the left
 * @param {import("./palettes.js").Palette} palette
 * @returns {import("../actors/actor.js").Kind}
 */
declare function bunting(speed: number, letters: string[], facing: 1 | -1, { grounds, ink, trim }: import("./palettes.js").Palette): import("../actors/actor.js").Kind;
