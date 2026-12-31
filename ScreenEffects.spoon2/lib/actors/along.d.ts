declare const _exports: {
    Along: typeof Along;
    timetable: typeof timetable;
};
export = _exports;
import { Vector, MovingEntity } from "../engine/index.js";
import { Sprite, HIDDEN } from "../sprites/sprite.js";
export type Stop = {
    at: number;
    x: number;
    y: number;
    animation: string;
};
export type Place = {
    x: number;
    y: number;
    speed?: number;
    animation?: string;
    stays?: number;
    doing?: string;
};
/**
 * Where one is `at` a time, and what it plays from then on.
 * @typedef {{ at: number, x: number, y: number, animation: string }} Stop
 *
 * A place to go to, at a `speed`, playing `animation`. There one `stays` some seconds and plays `doing`.
 * @typedef {{ x: number, y: number, speed?: number, animation?: string, stays?: number, doing?: string }} Place
 */
/**
 * The timetable of a way.
 * @param {Place[]} places The first one is where it begins
 * @param {{ at?: number, speed: number, animation: string }} usual What holds for places that do not say it
 * @returns {Stop[]}
 */
declare function timetable([first, ...places]: Place[], { at, speed: usual, animation: walks }: {
    at?: number;
    speed: number;
    animation: string;
}): Stop[];
declare class Along extends MovingEntity {
    sprite: Sprite;
    full: any;
    staysThere: boolean;
    time: number;
    stops: Stop[] | undefined;
    /**
     * @param {import("../sprites/sprite.js").Look} look
     * @param {Stop[]} stops
     * @param {() => number} random
     * @param {{ staysThere?: boolean }} [options] With `staysThere`, it is still to be seen at the end, but nobody waits for it
     */
    constructor(look: import("../sprites/sprite.js").Look, stops: Stop[], random: () => number, { staysThere }?: {
        staysThere?: boolean;
    });
    /** Takes a way that begins now. @param {Stop[]} stops */
    follow(stops: Stop[]): void;
    /** @param {number} delta */
    update(delta: number): this;
    isGone(): boolean;
    _place(): void;
}
