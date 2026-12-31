export { Meeting };
import { Vector, GameEntity } from "../engine/index.js";
declare class Meeting extends GameEntity {
    ones: import("./actor.js").Actor[] | GameEntity[];
    others: import("./actor.js").Actor[];
    message: string;
    within: number;
    at: {
        x: number;
        y: number;
    };
    /** @type {Set<string>} The pairs that are near now. They get no second message until they part. */
    near: Set<string>;
    /**
     * @param {import("./actor.js").Actor[] | import("../engine/index.js").GameEntity[]} ones
     * @param {import("./actor.js").Actor[]} others
     * @param {{ message: string, within: number, at?: { x: number, y: number } }} rule `at` is the
     *     place on the other that counts, ahead of its feet and down from them
     */
    constructor(ones: import("./actor.js").Actor[] | import("../engine/index.js").GameEntity[], others: import("./actor.js").Actor[], { message, within, at }: {
        message: string;
        within: number;
        at?: {
            x: number;
            y: number;
        };
    });
    update(): this;
}
