export { Missile };
export { HITS };
import { Vector, MovingEntity } from "../engine/index.js";
import { Sprite, HIDDEN } from "../sprites/sprite.js";
declare const HITS: {
    message: string;
    within: number;
    at: {
        x: number;
        y: number;
    };
};
declare class Missile extends MovingEntity {
    kind: import("../kinds/missiles.js").MissileKind;
    burst: import("./burst.js").Burst;
    thrower: import("./actor.js").Actor;
    targets: import("./actor.js").Actor[];
    turn: number;
    random: () => number;
    /** @type {"waits" | "flies" | "falls" | "lies" | "shattered"} */
    state: "waits" | "flies" | "falls" | "lies" | "shattered";
    sprite: Sprite;
    /**
     * @param {import("../kinds/missiles.js").MissileKind} kind
     * @param {import("./actor.js").Actor} thrower
     * @param {import("./actor.js").Actor[]} targets It flies to the first, and warns them all
     * @param {import("./burst.js").Burst} burst It gets a message when this hits
     * @param {number} turn How many throws come before it
     * @param {() => number} random
     */
    constructor(kind: import("../kinds/missiles.js").MissileKind, thrower: import("./actor.js").Actor, targets: import("./actor.js").Actor[], burst: import("./burst.js").Burst, turn: number, random: () => number);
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
    _hit(): boolean;
    _shatter(): boolean;
}
