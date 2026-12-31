/**
 * Plays a short effect over the screen: confetti, fireworks, snow, rain, thunder,
 * falling emoji, a flock of birds, galloping horses or a beaver. An effect takes no clicks and no
 * keys, so you can go on working under it. It removes itself when it is over: the animals after
 * they have crossed the screen, and the others after 3 to 10 seconds.
 *
 * Several effects can play at once, except thunder: while it plays, a second one is ignored, so
 * that lightning never flashes fast.
 *
 * @example
 * hs.spoons.use("ScreenEffects", {
 *     config: { emoji: "🎉🥳" },
 *     hotkeys: { confetti: [["cmd", "alt", "ctrl"], "c"] },
 * })
 *
 * // or, from your own code:
 * hs.spoons.use("ScreenEffects", { fn: (spoon) => spoon.play("emoji", { text: "🍕" }) })
 */

const { effects: known } = require("./lib/effects.js")
const player = require("./lib/player.js")

// The effects that must not overlap with themselves.
const ALONE = ["thunder"]

/** @type {Set<{ name: string, stop: () => void }>} */
const playing = new Set()

const effects = module.exports = {
    /**
     * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
     * @type {string}
     */
    emoji: "🎉",

    bindings: {
        /** Throws confetti up from the lower corners. */
        confetti: () => play("confetti"),
        /** Lets ten rockets climb and burst over a dark sky. */
        fireworks: () => play("fireworks"),
        /** Lets snow fall. */
        snow: () => play("snow"),
        /** Lets rain fall. */
        rain: () => play("rain"),
        /** Plays a storm with three strikes of lightning. */
        thunder: () => play("thunder"),
        /** Lets the emoji of the setting `emoji` fall. */
        emoji: () => play("emoji"),
        /** Lets a flock of birds fly over the screen. */
        birds: () => play("birds"),
        /** Lets some horses gallop along the lower edge. */
        horses: () => play("horses"),
        /** Lets a beaver walk along the lower edge. */
        beaver: () => play("beaver"),
    },

    play, stop, shutdown,
}

/**
 * Plays an effect once. It throws an error for a name it does not know.
 *
 * The options are `text`, the emoji that fall in `"emoji"`, in place of the setting `emoji`, and
 * `screen`, the `HSScreen` to play on, in place of the one with the keyboard focus.
 * @param {string} name `"confetti"`, `"fireworks"`, `"snow"`, `"rain"`, `"thunder"`, `"emoji"`, `"birds"`, `"horses"` or `"beaver"`
 * @param {{ text?: string, screen?: HSScreen }} [options] What falls, and where
 * @returns {typeof effects} The Spoon, so calls can be chained
 */
function play(name, options = {}) {
    if (!Object.hasOwn(known, name)) {
        throw new Error(`ScreenEffects: there is no effect "${name}", only ${Object.keys(known).join(", ")}`)
    }
    if (ALONE.includes(name) && [...playing].some((run) => run.name === name)) return effects
    const screen = options.screen ?? hs.screen.main()
    if (!screen) return effects

    const { x, y, w, h } = screen.fullFrame
    const act = known[name]({ w, h }, Math.random, options.text ?? effects.emoji)
    if (!act) return effects

    const run = { name, stop: player.play(act, { x, y, w, h }, () => playing.delete(run)) }
    playing.add(run)
    return effects
}

/**
 * Ends every effect that is playing, at once. Does nothing if there is none.
 * @returns {typeof effects} The Spoon, so calls can be chained
 */
function stop() {
    for (const run of [...playing]) run.stop()
    return effects
}

/**
 * Ends every effect. Called by Hammerspoon 2 when your config is reloaded or it quits.
 */
function shutdown() {
    stop()
}
