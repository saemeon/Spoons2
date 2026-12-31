declare const _exports: {
    birdOf: typeof birdOf;
    LOOKS: Record<string, Look>;
};
export = _exports;
export type Corner = import("../sprites/outline.js").Corner;
export type Look = {
    limbs: import("../sprites/sprite.js").Limb[];
    size: import("../shapes.js").Range;
    colors: string[];
    beat: number;
    count: [number, number];
    place?: (index: number) => [number, number];
    pose: (lift: number, tipLift: number) => import("../sprites/animation.js").Frame;
};
/**
 * A bird of some look.
 * @param {string} [style] `"drawn"`, `"paper"`, `"parrot"`, `"gull"`, `"swan"` or `"goose"`
 * @returns {import("../actors/actor.js").Kind & Pick<Look, "count" | "place">}
 */
declare function birdOf(style?: string): import("../actors/actor.js").Kind & Pick<Look, "count" | "place">;
