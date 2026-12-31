declare const _exports: {
    pet: typeof pet;
};
export = _exports;
/**
 * @param {string} name
 * @param {number} width
 * @param {[number, number]} speed
 * @returns {import("../actors/actor.js").Kind}
 */
declare function pet(name: string, width: number, speed: [number, number]): import("../actors/actor.js").Kind;
