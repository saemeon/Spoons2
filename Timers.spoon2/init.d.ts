/**
 * Countdown timers in the menu bar, several at once, each with a name. At the end macOS shows a
 * notification and a sound plays. Pomodoro rounds, work and breaks in turn, are one more timer.
 *
 * It keeps the time at which a timer ends. So a timer is right after the Mac was asleep, and it
 * goes on after a reload of your config. Use it with hotkeys, from the menu bar, or from your own
 * code. The notification needs the permission Notifications, which you give in Hammerspoon's
 * settings; the sound plays without it.
 *
 * ### A length
 *
 * | You write | It means |
 * | --- | --- |
 * | `10`, `10 min`, `10m` | 10 minutes |
 * | `1h 30m`, `1h30`, `1.5 hours` | One and a half hours |
 * | `90s` | 90 seconds |
 * | `1:30`, `1:30:00` | Minutes and seconds, or with three numbers also hours, as the time left is shown |
 * | `at 15:30`, `at 3pm` | Until that time, today or else tomorrow |
 *
 * What follows is the name: `10 min tea`. A timer runs for a week at most.
 *
 * ### A timer
 *
 * The methods give a timer as it is at that moment:
 *
 * | Value | What it is |
 * | --- | --- |
 * | `id` | For the methods; `"pomodoro"` for the Pomodoro |
 * | `name` | Its name, or its length when it has none |
 * | `length`, `left` | In seconds |
 * | `isPaused` | true or false |
 * | `end` | When it ends, in milliseconds since 1970, or null while it is paused |
 * | `phase`, `round` | `"work"`, `"shortBreak"` or `"longBreak"`, and 1 for the first round; null for other timers |
 *
 * ### Pomodoro
 *
 * A break begins by itself when the work is over. The next work waits until you resume it, so
 * nothing runs while you are away. After the last round comes the long break, and then round 1.
 *
 * @example
 * hs.spoons.use("Timers", {
 *     config: { sound: "Glass" },
 *     hotkeys: {
 *         start: [["cmd", "alt"], "t"],
 *         pomodoro: [["cmd", "alt"], "p"],
 *     },
 *     start: true,
 * })
 *
 * // or, with a key for a timer you often need, and something of your own at the end:
 * hs.spoons.use("Timers", {
 *     config: { onEnd: (timer) => { if (timer.name === "tea") hs.speech.speak("The tea is ready") } },
 *     fn: (spoon) => { hs.hotkey.bind(["cmd", "alt"], "e", () => spoon.startTimer("4 min tea")) },
 *     start: true,
 * })
 */
declare const _exports: {
    /**
     * The sound at the end: a name that `hs.sound.systemSounds()` lists, or `""` for none. It also
     * plays while a Focus holds the notification back.
     * @type {string}
     */
    sound: string;
    /**
     * Shows the time left of the timer that ends next in the menu bar, while there is a timer. Its
     * menu has all of them.
     * @type {boolean}
     */
    menuBar: boolean;
    /**
     * Called with each timer that ends, a phase of the Pomodoro too, but not with one that you stop
     * or skip.
     * @type {((timer: ReturnType<typeof timers.list>[number]) => void) | null}
     */
    onEnd: ((timer: ReturnType<typeof timers.list>[number]) => void) | null;
    /**
     * The minutes of work in a Pomodoro round.
     * @type {number}
     */
    work: number;
    /**
     * The minutes of a short break.
     * @type {number}
     */
    shortBreak: number;
    /**
     * The minutes of the long break.
     * @type {number}
     */
    longBreak: number;
    /**
     * How many rounds of work there are before the long break.
     * @type {number}
     */
    rounds: number;
    bindings: {
        /** Asks for a length and a name, and starts a timer. */
        start: {
            pressed: () => void;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Pauses the timer that ends next. When none runs, resumes the one with the least time left. */
        pause: {
            pressed: () => void;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Stops the timer that ends next. */
        stop: {
            pressed: () => void;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Starts a Pomodoro, and then pauses and resumes it. */
        pomodoro: {
            pressed: () => void;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Ends the phase of the Pomodoro and begins the next one. */
        skip: {
            pressed: () => void;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Stops the Pomodoro. */
        stopPomodoro: {
            pressed: () => void;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
    };
    /**
     * The timers in the launcher Command Layer, from its version 0.114.0: a list with the prefix
     * `timer `, in which a typed length and name starts one. The launcher calls it by itself.
     * Nothing else uses it.
     * @param {any} cl What the launcher gives a plugin
     * @returns {any} The plugin
     */
    commandLayer: (cl: any) => any;
    start: typeof start;
    stop: typeof stop;
    shutdown: typeof shutdown;
    startTimer: typeof startTimer;
    askForTimer: typeof askForTimer;
    pauseTimer: typeof pauseTimer;
    resumeTimer: typeof resumeTimer;
    stopTimer: typeof stopTimer;
    timers: typeof list;
    startPomodoro: typeof startPomodoro;
    skipPomodoro: typeof skipPomodoro;
};
export = _exports;
declare const timers: {
    start: () => void;
    stop(): void;
    list(): import("./lib/timers.js").Timer[];
    add: (...given: any[]) => import("./lib/timers.js").Timer | null;
    pause: (...given: any[]) => import("./lib/timers.js").Timer | null;
    resume: (...given: any[]) => import("./lib/timers.js").Timer | null;
    remove: (...given: any[]) => import("./lib/timers.js").Timer | null;
    startPomodoro: (...given: any[]) => import("./lib/timers.js").Timer | null;
    skipPomodoro: (...given: any[]) => import("./lib/timers.js").Timer | null;
};
declare const spoon: {
    /**
     * The sound at the end: a name that `hs.sound.systemSounds()` lists, or `""` for none. It also
     * plays while a Focus holds the notification back.
     * @type {string}
     */
    sound: string;
    /**
     * Shows the time left of the timer that ends next in the menu bar, while there is a timer. Its
     * menu has all of them.
     * @type {boolean}
     */
    menuBar: boolean;
    /**
     * Called with each timer that ends, a phase of the Pomodoro too, but not with one that you stop
     * or skip.
     * @type {((timer: ReturnType<typeof timers.list>[number]) => void) | null}
     */
    onEnd: ((timer: ReturnType<typeof timers.list>[number]) => void) | null;
    /**
     * The minutes of work in a Pomodoro round.
     * @type {number}
     */
    work: number;
    /**
     * The minutes of a short break.
     * @type {number}
     */
    shortBreak: number;
    /**
     * The minutes of the long break.
     * @type {number}
     */
    longBreak: number;
    /**
     * How many rounds of work there are before the long break.
     * @type {number}
     */
    rounds: number;
    bindings: {
        /** Asks for a length and a name, and starts a timer. */
        start: {
            pressed: () => void;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Pauses the timer that ends next. When none runs, resumes the one with the least time left. */
        pause: {
            pressed: () => void;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Stops the timer that ends next. */
        stop: {
            pressed: () => void;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Starts a Pomodoro, and then pauses and resumes it. */
        pomodoro: {
            pressed: () => void;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Ends the phase of the Pomodoro and begins the next one. */
        skip: {
            pressed: () => void;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Stops the Pomodoro. */
        stopPomodoro: {
            pressed: () => void;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
    };
    /**
     * The timers in the launcher Command Layer, from its version 0.114.0: a list with the prefix
     * `timer `, in which a typed length and name starts one. The launcher calls it by itself.
     * Nothing else uses it.
     * @param {any} cl What the launcher gives a plugin
     * @returns {any} The plugin
     */
    commandLayer: (cl: any) => any;
    start: typeof start;
    stop: typeof stop;
    shutdown: typeof shutdown;
    startTimer: typeof startTimer;
    askForTimer: typeof askForTimer;
    pauseTimer: typeof pauseTimer;
    resumeTimer: typeof resumeTimer;
    stopTimer: typeof stopTimer;
    timers: typeof list;
    startPomodoro: typeof startPomodoro;
    skipPomodoro: typeof skipPomodoro;
};
/**
 * Takes up the timers from before a reload. One that ended meanwhile is told now. The other methods
 * do this too when you did not call it.
 * @returns {typeof spoon} The Spoon, so calls can be chained
 */
declare function start(): typeof spoon;
/**
 * Takes the timers out of the menu bar and tells no end, until `start()` or another method is
 * called. The timers are kept, and their time goes on. To end one, use `stopTimer()`.
 * @returns {typeof spoon} The Spoon, so calls can be chained
 */
declare function stop(): typeof spoon;
/**
 * Leaves the timers for the next start. Called by Hammerspoon 2 when your config is reloaded or it
 * quits.
 */
declare function shutdown(): void;
/**
 * Starts a timer. It throws an error for a length that it cannot read.
 * @param {string | number} length A length as described above, such as `"10 min tea"`, or a number of minutes
 * @param {string} [name] What to call it, in place of the name in `length`
 * @returns {ReturnType<typeof timers.add>} The timer
 */
declare function startTimer(length: string | number, name?: string): ReturnType<typeof timers.add>;
/**
 * Asks for a length and a name in a dialog, and starts the timer. It asks again when it cannot read
 * the length.
 * @param {string} [text] What stands in the field
 */
declare function askForTimer(text?: string): void;
/**
 * Gives the timers, the running ones first, and the one that ends next at the top.
 * @returns {ReturnType<typeof timers.list>} The timers as they are now
 */
declare function list(): ReturnType<typeof timers.list>;
/**
 * Pauses a timer.
 * @param {string} id Its `id`
 * @returns {ReturnType<typeof timers.pause>} The timer, or null when none with this `id` runs
 */
declare function pauseTimer(id: string): ReturnType<typeof timers.pause>;
/**
 * Lets a paused timer go on.
 * @param {string} id Its `id`
 * @returns {ReturnType<typeof timers.resume>} The timer, or null when none with this `id` is paused
 */
declare function resumeTimer(id: string): ReturnType<typeof timers.resume>;
/**
 * Ends a timer without a notification.
 * @param {string} id Its `id`
 * @returns {ReturnType<typeof timers.remove>} The timer as it was, or null when there is none with this `id`
 */
declare function stopTimer(id: string): ReturnType<typeof timers.remove>;
/**
 * Starts a Pomodoro with the first round of work, or resumes the one that is paused.
 * @returns {ReturnType<typeof timers.startPomodoro>} Its timer
 */
declare function startPomodoro(): ReturnType<typeof timers.startPomodoro>;
/**
 * Ends the phase of the Pomodoro without a notification, and begins the next one at once.
 * @returns {ReturnType<typeof timers.skipPomodoro>} Its timer, or null when there is no Pomodoro
 */
declare function skipPomodoro(): ReturnType<typeof timers.skipPomodoro>;

// Adds Timers to hs.spoons, for configs written in TypeScript. Generated by tools/build.js.
declare global {
    interface HSSpoons { "Timers": HSSpoonOf<typeof _exports> }
    namespace hs.spoons { const Timers: HSSpoons["Timers"] }
}
