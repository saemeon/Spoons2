export { Prop };
import { Vector, MovingEntity } from "../engine/index.js";
import { Sprite } from "../sprites/sprite.js";
declare class Prop extends MovingEntity {
    kind: import("../kinds/props.js").PropKind;
    sprite: Sprite;
    /** @type {import("./actor.js").Actor | null} */
    holder: import("./actor.js").Actor | null;
    /** Where it lies when nobody holds it */
    place: Vector;
    /** How far it still is from where it belongs */
    away: Vector;
    /**
     * @param {import("../kinds/props.js").PropKind} kind
     * @param {import("./actor.js").Actor} holder Who has it at first. Its sprite has a `hand`.
     * @param {() => number} random
     */
    constructor(kind: import("../kinds/props.js").PropKind, holder: import("./actor.js").Actor, random: () => number);
    /** @param {{ sender: any, message: string }} telegram */
    handleMessage({ sender, message }: {
        sender: any;
        message: string;
    }): boolean;
    /** @param {number} delta */
    update(delta: number): this;
    /** The scene does not wait for it, but for the one who holds it. */
    isGone(): boolean;
    _home(): Vector;
}
