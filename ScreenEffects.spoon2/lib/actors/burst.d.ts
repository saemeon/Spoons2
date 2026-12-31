export { Burst };
import { MovingEntity } from "../engine/index.js";
import { Sprite, HIDDEN } from "../sprites/sprite.js";
declare class Burst extends MovingEntity {
    sprite: Sprite;
    left: number;
    /**
     * @param {import("../sprites/sprite.js").Look} look Its animation is `burst`, and is played once
     * @param {1 | -1} facing
     * @param {() => number} random
     */
    constructor(look: import("../sprites/sprite.js").Look, facing: 1 | -1, random: () => number);
    /**
     * Lets it wait at a place, unless it can be seen. What is drawn is blended from its last place, so
     * it has to be near before it is shown.
     * @param {import("../engine/index.js").Vector} position
     */
    waitAt(position: import("../engine/index.js").Vector): void;
    /** @param {{ sender: any, message: string }} telegram */
    handleMessage({ sender, message }: {
        sender: any;
        message: string;
    }): boolean;
    /** @param {number} delta */
    update(delta: number): this;
    isGone(): boolean;
}
