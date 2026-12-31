declare const _exports: {
    dancer: typeof dancer;
};
export = _exports;
export type Does = import("../kinds/human/human.js").Does;
/** @typedef {import("../kinds/human/human.js").Does} Does */
/**
 * `x` is where they dance. `make` gives the kind for what they do: `moving` on the way, and `dancing`,
 * with the number of beats that one round of it takes. With `turns`, they go back to where they came
 * from.
 * @param {() => number} random
 * @param {{ x: number, y: number, facing: 1 | -1, bpm: number, turns?: boolean, make: (does: Record<string, Does>) => import("./actor.js").Kind,
 *     moving: Partial<Does>, dancing: Partial<Does> & { beats: number } }} options
 */
declare function dancer(random: () => number, { x, y, facing, bpm, turns, make, moving, dancing: { beats, ...dancing } }: {
    x: number;
    y: number;
    facing: 1 | -1;
    bpm: number;
    turns?: boolean;
    make: (does: Record<string, Does>) => import("./actor.js").Kind;
    moving: Partial<Does>;
    dancing: Partial<Does> & {
        beats: number;
    };
}): import("./actor.js").Actor;
