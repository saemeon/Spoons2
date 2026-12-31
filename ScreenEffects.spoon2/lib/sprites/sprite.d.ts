export { Sprite };
export { HIDDEN };
export type Limb = {
    name: string;
    shade?: number;
    color?: string | string[];
    sharp?: boolean;
    thing?: import("../drawing/objects.js").Thing;
    scale?: number;
    mirrors?: boolean;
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
    heads?: boolean;
    animations: Record<string, Animation>;
};
/**
 * A limb is an outline with a colour, drawn in the order of the list. The colour is that of the
 * sprite, or its own `color`, or one of a list of them, made darker by `shade` (0 is black). Its
 * corners are round, unless it is `sharp`. A limb with a `thing` shows that object of the shared core
 * as a picture, with its middle at the one point of the limb, `scale` times as large. It is never
 * mirrored, so that it can be read, unless it `mirrors`. The point can have a third number, how many
 * degrees the thing is turned, to the right in the look.
 * @typedef {{ name: string, shade?: number, color?: string | string[], sharp?: boolean, thing?: import("../drawing/objects.js").Thing, scale?: number, mirrors?: boolean }} Limb
 *
 * `duration` is how many seconds one round takes. An animation that `keepsPhase` begins where the
 * last one was, and not at its first frame, so that a walk goes on.
 * @typedef {{ frames: import("./animation.js").Frames, duration: import("../shapes.js").Range, keepsPhase?: boolean }} Animation
 *
 * A look is drawn around 0, 0 and turned to the right. One that `tilts` points its nose up when it
 * climbs. One that `heads`, such as a spider seen from above, points it wherever it goes.
 * @typedef {{ limbs: Limb[], size: import("../shapes.js").Range, colors: string[], tilts?: boolean, heads?: boolean, animations: Record<string, Animation> }} Look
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
    /** Where it heads, in radians, down from the right or the left that it faces */
    heading: number;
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
     * @param {{ x: number, y: number }} velocity
     */
    update(delta: number, velocity: {
        x: number;
        y: number;
    }): void;
    /** Turns to where it goes, the short way round. It never mirrors, and stays as it is when it stops. */
    _head(delta: any, { x, y }: {
        x: any;
        y: any;
    }): void;
    /** The elements as they are at first, without what `draw` gives. */
    elements(): any[];
    /**
     * The attributes that put each limb in its place. An outline of the same shape as the last time
     * is left out and only moved, as a body does in a walk: a new outline costs much more.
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
    /** The matrix of a thing at its point of the sprite. With `facing` 1, it can be read. */
    _thingMatrix(point: any, position: any, scale: any, facing: any): {
        m11: number;
        m12: number;
        m21: number;
        m22: number;
        tX: number;
        tY: number;
    };
}
