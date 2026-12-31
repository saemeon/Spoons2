declare const _exports: {
    createTimers: typeof createTimers;
    POMODORO: string;
};
export = _exports;
export type Kept = {
    id: string;
    name: string;
    length: number;
    end?: number;
    left?: number;
    phase?: string;
    round?: number;
};
export type Timer = {
    id: string;
    name: string;
    length: number;
    left: number;
    isPaused: boolean;
    end: number | null;
    phase: string | null;
    round: number | null;
};
/**
 * @typedef {{ id: string, name: string, length: number, end?: number, left?: number, phase?: string, round?: number }} Kept
 *   A running timer has `end`, a paused one `left`. All are in milliseconds.
 * @typedef {{ id: string, name: string, length: number, left: number, isPaused: boolean, end: number | null, phase: string | null, round: number | null }} Timer
 *   What the outside gets: `length` and `left` in seconds, `end` in milliseconds since 1970.
 */
/**
 * @param {object} world
 * @param {() => number} world.now In milliseconds
 * @param {(seconds: number, run: () => void) => { stop: () => void }} world.after
 * @param {() => any} world.load What `save` was given last, in this or an earlier run
 * @param {(timers: Kept[]) => void} world.save
 * @param {() => Record<string, any>} world.settings
 * @param {(ended: Timer, next: Timer | null, isLate: boolean) => void} world.onEnd
 * @param {() => void} world.onTick The time left is another one
 * @param {() => void} world.onChange A timer came, went, was paused or resumed
 */
declare function createTimers(world: {
    now: () => number;
    after: (seconds: number, run: () => void) => {
        stop: () => void;
    };
    load: () => any;
    save: (timers: Kept[]) => void;
    settings: () => Record<string, any>;
    onEnd: (ended: Timer, next: Timer | null, isLate: boolean) => void;
    onTick: () => void;
    onChange: () => void;
}): {
    start: () => void;
    stop(): void;
    /** Running ones first, the one that ends next at the top. */
    list(): Timer[];
    add: (...given: any[]) => Timer | null;
    pause: (...given: any[]) => Timer | null;
    resume: (...given: any[]) => Timer | null;
    remove: (...given: any[]) => Timer | null;
    startPomodoro: (...given: any[]) => Timer | null;
    skipPomodoro: (...given: any[]) => Timer | null;
};
