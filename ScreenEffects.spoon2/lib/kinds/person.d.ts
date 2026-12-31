declare const _exports: {
    person: typeof person;
    SIGN: {
        x: number;
        y: number;
        w: number;
        h: number;
    };
};
export = _exports;
/**
 * Someone who walks at a speed, with a letter on a sign or, without one, with a long pole.
 * @param {number} speed
 * @param {string} [letter]
 * @returns {import("../actors/actor.js").Kind}
 */
declare function person(speed: number, letter?: string): import("../actors/actor.js").Kind;
