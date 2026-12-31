/**
 * Plays a short effect over the screen: confetti, fireworks, snow, rain, thunder,
 * falling emoji, a flock of birds, galloping horses, a beaver, people who walk by, a present, or a banner with your text that
 * people carry or a plane pulls. An effect takes no clicks and no
 * keys, so you can go on working under it. It removes itself when it is over: the animals after
 * they have crossed the screen, and the others after 3 to 10 seconds.
 *
 * Several effects can play at once, and a scene plays some of them, each at its time. Only thunder
 * is never played twice at once: a second one is left out, so that lightning never flashes fast.
 *
 * @example
 * hs.spoons.use("ScreenEffects", {
 *     config: { emoji: "🎉🥳" },
 *     hotkeys: { confetti: [["cmd", "alt", "ctrl"], "c"] },
 * })
 *
 * // or, from your own code:
 * hs.spoons.use("ScreenEffects", { fn: (spoon) => spoon.play("banner", { text: "Happy Birthday", type: "plane" }) })
 *
 * // or a scene, in which confetti comes when the banner is in the middle:
 * hs.spoons.use("ScreenEffects", {
 *     fn: (spoon) => spoon.play([{ name: "banner", text: "Well done" }, { name: "confetti", when: "middle" }]),
 * })
 */

const { effects: known } = require("./lib/effects.js")
const { scene } = require("./lib/scene.js")
const player = require("./lib/player.js")

// The effects that must not overlap with themselves.
const ALONE = ["thunder"]

/** @type {Set<{ names: string[], stop: () => void }>} */
const playing = new Set()

const effects = module.exports = {
    /**
     * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
     * @type {string}
     */
    emoji: "🎉",

    /**
     * What stands on `banner` when `play()` gets no text.
     * @type {string}
     */
    banner: "Happy Birthday",

    /**
     * The slogans of `protest` when `play()` gets no text, with `|` between them.
     * @type {string}
     */
    protest: "More cake!|No Mondays|Free coffee|Longer weekends|Save the naps",

    /**
     * The present in `gift` when `play()` gets no text. It is one of these emoji.
     * @type {string}
     */
    gift: "🎁🌹🎈🎂",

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
        /** Lets some people walk along the lower edge, and wave. */
        people: () => play("people"),
        /** Lets people protest before a line of police, with slogans and flying tomatoes. */
        protest: () => play("protest"),
        /** Lets a dog run after a cat. */
        chase: () => play("chase"),
        /** Lets someone give a present to someone else. */
        gift: () => play("gift"),
        /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
        banner: () => play("banner"),
    },

    play, stop, shutdown,
}

/**
 * Plays an effect once, or a scene: a list of effects, each with its `name`, its options and `at`,
 * the seconds after which it starts. With `when`, it waits first for the one before it in the list:
 * `"middle"` until that is in the middle of the screen, `"end"` until it is over. It throws an error
 * for a name it does not know.
 *
 * The options are `text`, what falls in `"emoji"`, stands on the `"banner"` or is
 * demanded in the `"protest"` (with `|` between the slogans), or is the `"gift"`, in place of the
 * settings, `type`, how the banner comes: `"signs"`, `"cloth"` or `"plane"`, or how the gift gets to
 * the other one: `"hand"` or `"found"`, `style`, how people look: `"drawn"`, or `"paper"` for ones that
 * are cut out of paper, `band`, whether
 * musicians walk in front of the people with the banner (they do unless it is `false`), and
 * `screen`, the `HSScreen` to play on, in place of the one with the keyboard focus. A scene takes
 * `screen` only.
 * @param {string | { name: string, at?: number, when?: "middle" | "end", text?: string, type?: string, band?: boolean, style?: string }[]} what `"confetti"`, `"fireworks"`, `"snow"`, `"rain"`, `"thunder"`, `"emoji"`, `"birds"`, `"horses"`, `"beaver"`, `"people"`, `"protest"`, `"chase"`, `"gift"` or `"banner"`, or a list
 * @param {{ text?: string, type?: string, band?: boolean, style?: string, screen?: HSScreen }} [options] What is shown, and where
 * @returns {typeof effects} The Spoon, so calls can be chained
 */
function play(what, options = {}) {
    const wanted = typeof what === "string" ? [{ name: what, text: options.text, type: options.type, band: options.band, style: options.style }] : what
    for (const { name } of wanted) {
        if (!Object.hasOwn(known, name)) {
            throw new Error(`ScreenEffects: there is no effect "${name}", only ${Object.keys(known).join(", ")}`)
        }
    }
    const unknown = wanted.find(({ when }) => when !== undefined && when !== "middle" && when !== "end")
    if (unknown) throw new Error(`ScreenEffects: "${unknown.when}" is not a time to wait for, only middle, end`)
    const screen = options.screen ?? hs.screen.main()
    if (!screen) return effects

    const { x, y, w, h } = screen.fullFrame
    const allowed = wanted.filter(({ name }, index) => !ALONE.includes(name) || !(isPlaying(name) || wanted.slice(0, index).some((each) => each.name === name)))
    const act = scene(allowed.map(({ name, at, when, text, type, band, style }) => {
        const cast = known[name]({ w, h }, Math.random, { text: text ?? effects[name], type, band, style })
        return { ...cast, at, when }
    }), { w, h })
    if (!act.elements.length) return effects

    const run = { names: allowed.map(({ name }) => name), stop: player.play(act, { x, y, w, h }, () => playing.delete(run)) }
    playing.add(run)
    return effects
}

function isPlaying(name) {
    return [...playing].some(({ names }) => names.includes(name))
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
