export { Missile };
import { Vector, MovingEntity } from "../engine/index.js";
import { Sprite } from "../sprites/sprite.js";
declare class Missile extends MovingEntity {
    thrower: import("./actor.js").Actor;
    targets: import("./actor.js").Actor[];
    turn: number;
    random: () => number;
    /** @type {"waits" | "flies" | "falls" | "lies"} */
    state: "waits" | "flies" | "falls" | "lies";
    left: number;
    sprite: Sprite;
    /**
     * @param {string} emoji
     * @param {import("./actor.js").Actor} thrower
     * @param {import("./actor.js").Actor[]} targets It flies to the first, and warns them all
     * @param {number} turn How many throws come before it
     * @param {() => number} random
     */
    constructor(emoji: string, thrower: import("./actor.js").Actor, targets: import("./actor.js").Actor[], turn: number, random: () => number);
    /** @param {{ sender: any, message: string }} telegram */
    handleMessage({ sender, message }: {
        sender: any;
        message: string;
    }): boolean;
    /** @param {number} delta */
    update(delta: number): this;
    /** The scene does not wait for it, unless it moves. */
    isGone(): boolean;
    _follow(): void;
    _fall(time: any): void;
    _arrive(): void;
}
