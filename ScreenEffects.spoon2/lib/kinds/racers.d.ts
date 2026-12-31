declare const _exports: {
    racehorse: typeof racehorse;
    greyhound: typeof greyhound;
    lure: import("../sprites/sprite.js").Look & {
        states: Record<string, import("../actors/actor.js").Doing>;
        reach?: number;
    };
};
export = _exports;
/**
 * A horse with a jockey.
 * @param {number} number From 1
 * @returns {import("../actors/actor.js").Kind}
 */
declare function racehorse(number: number): import("../actors/actor.js").Kind;
/**
 * A greyhound in its jacket.
 * @param {number} number From 1
 * @returns {import("../actors/actor.js").Kind}
 */
declare function greyhound(number: number): import("../actors/actor.js").Kind;
