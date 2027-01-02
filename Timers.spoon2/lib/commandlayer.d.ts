/**
 * ## Before you start
 *
 * - Load it in your `init.js`, started, so that a timer goes on after a reload:
 *
 *     ```js
 *     hs.spoons.use("Timers", { start: true })
 *     ```
 *
 * - Allow Notifications to see that a timer is over. Without it a timer only plays its sound.
 *
 * ## How to use it
 *
 * `timer ` and a time and a name, such as `timer 4 min tea`, starts a timer. `timer ` alone lists those that run. The Pomodoro rounds are commands.
 */
declare const _exports: {
    commandLayer: typeof commandLayer;
};
export = _exports;
/**
 * @param {any} cl What the launcher gives a plugin
 * @param {any} spoon
 * @param {{ now: () => number, watch: (changed: () => void) => () => void }} inside
 * @returns {any} The plugin
 */
declare function commandLayer(cl: any, spoon: any, { now, watch }: {
    now: () => number;
    watch: (changed: () => void) => () => void;
}): any;
