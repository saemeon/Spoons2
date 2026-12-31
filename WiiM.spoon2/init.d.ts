/**
 * Finds the WiiM speakers and streamers on your network, reads what they play, and steers them:
 * play, volume, input, presets, equaliser, repeat, output and sleep timer.
 *
 * It is a building block for a config or another Spoon. It shows nothing and takes no keys. It
 * looks for speakers from the first time you ask for them, and macOS then asks once whether
 * Hammerspoon may use the local network. It uses
 * [WiiM's HTTP API](https://www.wiimhome.com/pdf/HTTP%20API%20for%20WiiM%20Products.pdf).
 *
 * ### A speaker
 *
 * `speaker.state` is what was last read: `undefined` before the first read, and `null` when the
 * speaker did not answer. Otherwise it has:
 *
 * | Value | What it is |
 * | --- | --- |
 * | `volume`, `muted`, `playing` | 0 to 100, and true or false |
 * | `title`, `artist` | What plays, or `""` |
 * | `source` | Where it comes from, to show: `"Spotify"`, `"AirPlay"`, `"Line In"` |
 * | `input` | A word of `inputs` |
 * | `repeat` | A word of `repeats`, or `""` |
 * | `equaliser` | Its name, or `""` when it is off |
 * | `output` | A word of `outputs`, or `""` for one that WiiM's document does not name |
 * | `sleepMinutes` | Until the speaker goes off, or 0 |
 *
 * `speaker.name` and `speaker.address` say which one it is; the address is `null` while it is not on
 * the network. `speaker.read(maxAge)` reads the state and resolves with it. A state younger than
 * `maxAge` seconds is not read again.
 *
 * **Commands:** `playPause()`, `next()`, `previous()`, `playPreset(number)`, `setVolume(volume)`,
 * `changeVolume(by)`, `setMuted(muted)`, `toggleMuted()`, `setInput(input)`, `setEqualiser(name)`
 * (`""` for off), `setRepeat(repeat)`, `setOutput(output)`, `setSleepTimer(minutes)` (0 for off) and
 * `restart()`.
 *
 * Each command resolves with whether the speaker took it: false when it did not answer, refused, or
 * cannot do it. The new value is in `state` at once, except for `setInput()`, and is read again when
 * the speaker has it. `changeVolume()` adds up the steps that come faster than the speaker answers,
 * so a key can repeat. A speaker can have another volume for each input. A change of the input can
 * take some seconds.
 *
 * **What a speaker cannot do is not sent to it:** an input, an equaliser or a preset that is not in
 * its lists, `restart()` on a model that does not know it (WiiM Pro Plus), and a command that it did
 * not know before. `supports(command, value)` resolves with whether a command can be sent, such as
 * `supports("restart")` or `supports("setInput", "HDMI")`.
 *
 * **Lists**, asked from the speaker each time: `inputs()`, `equalisers()` and `presets()`, which
 * are `{ number, name, source }`.
 *
 * @example
 * hs.spoons.use("WiiM", {
 *     fn: (spoon) => {
 *         const wiim = spoon.create({
 *             onState: (speaker, change) => {
 *                 if (change && "volume" in change) hs.ui.alert(`${speaker.name}  ${change.volume}`).show()
 *             },
 *         })
 *         const louder = (by) => wiim.speaker("Kitchen")?.changeVolume(by)
 *         hs.hotkey.bind(["cmd", "alt"], "up", () => louder(5))
 *         hs.hotkey.bind(["cmd", "alt"], "down", () => louder(-5))
 *         wiim.refresh()
 *     },
 * })
 */
declare const _exports: {
    /**
     * The inputs, with a label for each: `wifi`, `bluetooth`, `line-in`, `optical`, `HDMI` and `udisk`.
     * @type {Record<string, string>}
     */
    inputs: Record<string, string>;
    /**
     * The ways to repeat, with a label for each: `off`, `all`, `one`, `shuffle` and
     * `shuffleOnce`.
     * @type {Record<string, string>}
     */
    repeats: Record<string, string>;
    /**
     * The outputs, with a label for each: `optical`, `lineOut` and `coaxial`.
     * @type {Record<string, string>}
     */
    outputs: Record<string, string>;
    /**
     * The speakers in the launcher Command Layer, from its version 0.114.0: a list, a panel for each
     * speaker and commands. The launcher calls it by itself. Nothing else uses it.
     * @param {any} cl What the launcher gives a plugin
     * @returns {any} The plugin
     */
    commandLayer: (cl: any) => any;
    create: typeof create;
    shutdown: typeof shutdown;
};
export = _exports;
import { createClient, stopAll } from "./lib/client.js";
/**
 * Makes a client. It does nothing until you ask it for speakers.
 *
 * **Options:**
 * - `speakers`: speakers that are not found by themselves, `[{ name, address }]`, or a function
 *   that returns them. They win over a found one of the same name
 * - `timeout`: how long a speaker may take to answer, in seconds
 * - `onSpeakers()`: a speaker came, went or has another address
 * - `onState(speaker, change)`: a state is new. `change` has the values that a command just set,
 *   such as `{ volume: 35 }`, and is null when the state was read from the speaker
 *
 * An unknown option throws.
 *
 * **The client** has `speakers()`, sorted by name; `speaker(name)`, which is null when it is not on
 * the network; `waitForSpeakers(seconds)`, which resolves with the speakers as soon as there is one;
 * `refresh()`, which reads every speaker; and `stop()`. Nothing is read by itself: call `refresh()`
 * as often as you need it.
 * @param {{ speakers?: { name: string, address: string }[] | (() => { name: string, address: string }[]), timeout?: number, onSpeakers?: () => void, onState?: (speaker: any, change: Record<string, any> | null) => void }} [options] What it knows and what it calls
 * @returns {ReturnType<typeof createClient>} The client
 */
declare function create(options?: {
    speakers?: {
        name: string;
        address: string;
    }[] | (() => {
        name: string;
        address: string;
    }[]);
    timeout?: number;
    onSpeakers?: () => void;
    onState?: (speaker: any, change: Record<string, any> | null) => void;
}): ReturnType<typeof createClient>;
/**
 * Stops every client. Called by Hammerspoon 2 when your config is reloaded or it quits.
 */
declare function shutdown(): void;

// Adds WiiM to hs.spoons, for configs written in TypeScript. Generated by tools/build.js.
declare global {
    interface HSSpoons { "WiiM": HSSpoonOf<typeof _exports> }
    namespace hs.spoons { const WiiM: HSSpoons["WiiM"] }
}
