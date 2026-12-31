export { Sprite };
export { HIDDEN };
export type Limb = {
    name: string;
    shade?: number;
    color?: string | string[];
    sharp?: boolean;
    text?: string;
    textSize?: number;
    width?: number;
    emoji?: boolean;
};
export type Animation = {
    frames: import("./animation.js").Frames;
    duration: import("../shapes.js").Range;
    keepsPhase?: boolean;
};
export type Look = {
    limbs: Limb[];
    size: import("../shapes.js").Range;
    colors: string[];
    tilts?: boolean;
    animations: Record<string, Animation>;
};
/**
 * A limb is an outline with a colour, drawn in the order of the list. The colour is that of the
 * sprite, or its own `color`, or one of a list of them, made darker by `shade` (0 is black). Its
 * corners are round, unless it is `sharp`. A limb with a `text` shows that around its one point,
 * in a box of `width`; it is never mirrored, unless it is an `emoji`. The point can have a third
 * number, how many degrees the text is turned, to the right in the look.
 * @typedef {{ name: string, shade?: number, color?: string | string[], sharp?: boolean, text?: string, textSize?: number, width?: number, emoji?: boolean }} Limb
 *
 * `duration` is how many seconds one round takes. An animation that `keepsPhase` begins where the
 * last one was, and not at its first frame, so that a walk goes on.
 * @typedef {{ frames: import("./animation.js").Frames, duration: import("../shapes.js").Range, keepsPhase?: boolean }} Animation
 *
 * A look is drawn around 0, 0 and turned to the right. One that `tilts` points its nose up when it
 * climbs.
 * @typedef {{ limbs: Limb[], size: import("../shapes.js").Range, colors: string[], tilts?: boolean, animations: Record<string, Animation> }} Look
 */
declare const HIDDEN = 0.001;
declare class Sprite {
    look: Look;
    facing: -1 | 1;
    random: () => number;
    size: any;
    color: string;
    playing: string;
    duration: number;
    phase: number;
    /** @type {import("./outline.js").Corner[][]} What was drawn last of each limb */
    _drawn: import("./outline.js").Corner[][];
    /**
     * @param {Look} look
     * @param {1 | -1} facing 1 for the right
     * @param {() => number} random
     */
    constructor(look: Look, facing: 1 | -1, random: () => number);
    /**
     * Plays an animation again and again. One that is playing already goes on.
     * @param {string} name
     */
    play(name: string): void;
    /**
     * Goes on by some seconds, and turns to where the actor goes.
     * @param {number} delta
     * @param {{ x: number }} velocity
     */
    update(delta: number, velocity: {
        x: number;
    }): void;
    /** The elements as they are at first, without what `draw` gives. */
    elements(): ({
        type: string;
        action: string;
        closed: boolean;
        fillColor: string;
    } | {
        action?: undefined;
        closed?: undefined;
        fillColor?: undefined;
        asPicture?: boolean | undefined;
        type: string;
        text: string;
        textSize: number | undefined;
        textWeight: string;
        textDesign: string;
        textColor: string;
        textAlignment: string;
        frame: {
            x: number;
            y: number;
            w: number | undefined;
            h: number;
        };
    })[];
    /**
     * The attributes that put each limb in its place. An outline that is the same as the last time
     * is left out.
     * @param {{ x: number, y: number }} position
     * @param {{ x: number, y: number }} velocity
     * @param {number} scale Points on the screen for one point of the world
     * @returns {Record<string, any>[]}
     */
    draw(position: {
        x: number;
        y: number;
    }, velocity: {
        x: number;
        y: number;
    }, scale: number): Record<string, any>[];
    /**
     * Where the first point of a limb is now, from the place of the actor. It can be a point that is
     * not drawn, such as a hand.
     * @param {string} name
     * @returns {[number, number]}
     */
    pointOf(name: string): [number, number];
    _matrix(position: any, velocity: any, scale: any): {
        m11: number;
        m12: number;
        m21: number;
        m22: number;
        tX: number;
        tY: number;
    };
    /** The matrix of a text at its point of the sprite. With `facing` 1, it can be read. */
    _textMatrix(point: any, position: any, scale: any, facing: any): {
        m11: number;
        m12: number;
        m21: number;
        m22: number;
        tX: number;
        tY: number;
    };
}
