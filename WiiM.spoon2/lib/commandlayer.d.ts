/**
 * ## Before you start
 *
 * - Allow Local Network when macOS asks, to find the speakers.
 *
 * ## How to use it
 *
 * `wiim ` lists the speakers on your network with what they play. Pick one for its volume, source, presets, equaliser, repeat, output and sleep timer.
 *
 * Each option is a command too, such as "WiiM: Play or Pause". With more than one speaker it asks which one. `wiim.defaultSpeaker` sets the one that is meant. A key can name a speaker:
 *
 * ```json
 * { "key": "ctrl+alt+up", "global": true, "command": "wiim.volume.increase", "args": { "entry": "Kitchen" } }
 * ```
 */
declare const _exports: {
    commandLayer: typeof commandLayer;
    describe: typeof describe;
};
export = _exports;
/** What a speaker does now, as one line. */
declare function describe({ state }: {
    state: any;
}): string;
/**
 * @param {any} cl What the launcher gives a plugin
 * @param {(options: object) => any} create Makes a client
 * @returns {any} The plugin
 */
declare function commandLayer(cl: any, create: (options: object) => any): any;
