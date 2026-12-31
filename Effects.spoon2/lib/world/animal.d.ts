declare const _exports: {
    create: typeof create;
    act: typeof act;
    begin: typeof begin;
};
export = _exports;
export type Range = number | [number, number];
export type Behaviour = {
    views: import("./views.js").Views;
    cycle: Range;
    speed: Range;
    lasts: Range;
    then: string[];
};
export type Limb = {
    name: string;
    shade?: number;
    color?: string;
};
export type Creature = {
    limbs: Limb[];
    size: Range;
    colors: string[];
    tilts: boolean;
    behaviours: Record<string, Behaviour>;
};
export type Animal = {
    creature: Creature;
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    color: string;
    facing: 1 | -1;
    doing: string;
    phase: number;
    cycle: number;
    speed: number;
    until: number;
};
/**
 * @param {Creature} creature
 * @param {{ x: number, y: number, facing: 1 | -1 }} start
 * @param {() => number} random
 * @returns {Animal}
 */
declare function create(creature: Creature, { x, y, facing }: {
    x: number;
    y: number;
    facing: 1 | -1;
}, random: () => number): Animal;
/** Lets an animal begin a behaviour. One that goes on does not start its views again. */
declare function begin(animal: any, name: any, now: any, random: any): void;
/**
 * Moves the views on, and lets the animal do something else when it is time.
 * @param {Animal} animal
 * @param {number} now
 * @param {number} seconds Since the last time
 * @param {() => number} random
 */
declare function act(animal: Animal, now: number, seconds: number, random: () => number): void;
