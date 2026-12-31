/**
 * Quits apps that you have not used for a while. You name the apps, each with its minutes; no other
 * app is ever quit. An app is used while it is the app in front, and its minutes count from when it
 * leaves the front. Time in which the Mac sleeps does not count.
 *
 * It asks an app to quit, as cmd+q does, and never forces it. So an app with unsaved work shows its
 * own question and stays open until you answer. It is then not asked again until you have used it.
 * It needs no permission.
 *
 * ### What it leaves alone
 *
 * - The app in front, Finder and Hammerspoon.
 * - An app that keeps the Mac awake, as many do while they play or record. Its minutes start again
 *   when they are over and it still does so. An app that always keeps the Mac awake is never quit.
 *
 * ### What it does not know
 *
 * - Whether an app plays sound, when macOS or a helper of the app keeps the Mac awake for it.
 * - Whether an app is at work behind the others, such as with a download, an upload or a timer.
 * - Whether you read a window of an app that is not in front, such as on a second screen.
 *
 * Do not name an app that you use in one of these ways. An app that quits without a question on
 * cmd+q does so here too.
 *
 * ### The name of an app
 *
 * An app is named by its bundle identifier, with capital letters as they are. To get it, run
 * `osascript -e 'id of app "Preview"'` in Terminal.
 *
 * @example
 * hs.spoons.use("AutoQuit", {
 *     config: { apps: { "com.apple.Preview": 30, "com.apple.Dictionary": 10 } },
 *     start: true,
 * })
 *
 * // or, with a key that pauses it and starts it again:
 * hs.spoons.use("AutoQuit", {
 *     config: { apps: { "com.apple.Preview": 30 } },
 *     hotkeys: { toggle: [["cmd", "alt", "ctrl"], "q"] },
 *     start: true,
 * })
 */
declare const _exports: {
    /**
     * The apps to quit, each with the minutes after which it is quit: `{ "com.apple.Preview": 30 }`.
     * With none, nothing is quit. Call `start()` again after a change.
     * @type {Record<string, number>}
     */
    apps: Record<string, number>;
    /**
     * Whether a short message says which app was quit.
     * @type {boolean}
     */
    showMessage: boolean;
    bindings: {
        /** Pauses it, or starts it again, and says which. */
        toggle: {
            pressed: typeof toggle;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Pauses it for an hour, and says so. */
        pauseHour: {
            pressed: typeof pauseHour;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
    };
    start: typeof start;
    stop: typeof stop;
    pause: typeof pause;
    isRunning: typeof isRunning;
    shutdown: typeof shutdown;
};
export = _exports;
declare const spoon: {
    /**
     * The apps to quit, each with the minutes after which it is quit: `{ "com.apple.Preview": 30 }`.
     * With none, nothing is quit. Call `start()` again after a change.
     * @type {Record<string, number>}
     */
    apps: Record<string, number>;
    /**
     * Whether a short message says which app was quit.
     * @type {boolean}
     */
    showMessage: boolean;
    bindings: {
        /** Pauses it, or starts it again, and says which. */
        toggle: {
            pressed: typeof toggle;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Pauses it for an hour, and says so. */
        pauseHour: {
            pressed: typeof pauseHour;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
    };
    start: typeof start;
    stop: typeof stop;
    pause: typeof pause;
    isRunning: typeof isRunning;
    shutdown: typeof shutdown;
};
/**
 * Starts to count, for the apps that are open too. When it runs already or was paused, all minutes
 * start again. It throws an error for an app that it never quits, and for minutes that are not a
 * number above 0.
 * @returns {typeof spoon} The Spoon, so calls can be chained
 */
declare function start(): typeof spoon;
/**
 * Stops counting. Nothing is quit until `start()`.
 * @returns {typeof spoon} The Spoon, so calls can be chained
 */
declare function stop(): typeof spoon;
/**
 * Stops for now. A reload of your config ends the pause.
 * @param {number} [minutes] After how many minutes it starts again by itself. Without it, `start()` ends the pause
 * @returns {typeof spoon} The Spoon, so calls can be chained
 */
declare function pause(minutes?: number): typeof spoon;
/**
 * Whether it counts now.
 * @returns {boolean} False when it was not started, is stopped or is paused
 */
declare function isRunning(): boolean;
/**
 * Stops it. Called by Hammerspoon 2 when your config is reloaded or it quits.
 */
declare function shutdown(): void;
declare function toggle(): void;
declare function pauseHour(): void;

// Adds AutoQuit to hs.spoons, for configs written in TypeScript. Generated by tools/build.js.
declare global {
    interface HSSpoons { "AutoQuit": HSSpoonOf<typeof _exports> }
    namespace hs.spoons { const AutoQuit: HSSpoons["AutoQuit"] }
}
