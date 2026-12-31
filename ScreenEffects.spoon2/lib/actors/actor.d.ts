export { Actor };
import { Vector, Vehicle, State, StateMachine, FleeBehavior } from "../engine/index.js";
import { Sprite } from "../sprites/sprite.js";
import { PictureSprite } from "../sprites/picture-sprite.js";
export type Doing = {
    animation: string;
    speed: import("../shapes.js").Range;
    lasts: import("../shapes.js").Range;
    next: string[];
    tells?: {
        message: string;
        within?: number;
        delay?: number;
    };
    on?: Record<string, string>;
    flees?: boolean;
    turns?: boolean;
};
export type Kind = (import("../sprites/sprite.js").Look | import("../sprites/picture-sprite.js").PictureLook) & {
    states: Record<string, Doing>;
    reach?: number;
};
declare class Actor extends Vehicle {
    random: () => number;
    target: Vector;
    sprite: PictureSprite | Sprite;
    fright: FleeBehavior;
    reach: number;
    time: number;
    until: number;
    speed: number;
    mind: StateMachine;
    /**
     * @param {Kind} kind
     * @param {{ x: number, y: number, facing: 1 | -1, target: import("../engine/index.js").Vector }} start `target` is where it goes, and may move
     * @param {() => number} random
     */
    constructor(kind: Kind, { x, y, facing, target }: {
        x: number;
        y: number;
        facing: 1 | -1;
        target: import("../engine/index.js").Vector;
    }, random: () => number);
    /** @param {number} delta */
    update(delta: number): this;
    /**
     * Sends a message to all others that are near enough.
     * @param {{ message: string, within?: number, delay?: number }} news
     */
    tell({ message, within, delay }: {
        message: string;
        within?: number;
        delay?: number;
    }): void;
    /** @param {any} telegram */
    handleMessage(telegram: any): boolean;
    /**
     * Whether it has left for good: it is out of sight, and its target is not on the way back.
     * @param {{ w: number, h: number }} size
     */
    isGone({ w, h }: {
        w: number;
        h: number;
    }): boolean;
}
