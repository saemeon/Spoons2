export { Finish };
import { MovingEntity } from "../engine/index.js";
import { Sprite } from "../sprites/sprite.js";
declare class Finish extends MovingEntity {
    sprite: Sprite;
    runners: import("./actor.js").Actor[];
    burst: import("./burst.js").Burst;
    ground: number;
    under: number;
    nose: number;
    left: number;
    /** @type {import("./actor.js").Actor | null} */
    winner: import("./actor.js").Actor | null;
    /**
     * @param {import("../sprites/sprite.js").Look & { height: number }} look Its animations are `waits` and, for each number, `won1` and so on. `height` is how far it has to go down
     * @param {{ x: number, y: number, facing: 1 | -1, nose: number }} place `nose` is how far the nose of a runner is ahead of its place
     * @param {import("./actor.js").Actor[]} runners In the order of their numbers
     * @param {import("./burst.js").Burst} burst
     * @param {() => number} random
     */
    constructor(look: import("../sprites/sprite.js").Look & {
        height: number;
    }, { x, y, facing, nose }: {
        x: number;
        y: number;
        facing: 1 | -1;
        nose: number;
    }, runners: import("./actor.js").Actor[], burst: import("./burst.js").Burst, random: () => number);
    /** @param {number} delta */
    update(delta: number): this;
    isGone(): boolean;
}
