/**
 * Plays a short effect over the screen: confetti, fireworks, snow, rain, thunder,
 * falling emoji, a flock of birds, galloping horses, a horse race, a greyhound race, a beaver, people who walk by, a disco, a concert, a present, or a banner with your text that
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
const { tapping, beatOf } = require("./lib/beat.js")
const { beatIn } = require("./lib/tempo.js")
const ear = require("./lib/host/ear.js")

// The effects that must not overlap with themselves.
const ALONE = ["thunder"]

/** @type {Set<{ names: string[], stop: () => void }>} */
const playing = new Set()

const tapped = tapping()

// How long the music is heard, and how long before a beat the disco has to be started to be drawn on it.
const LISTEN = 9
const DRAWING = 0.03

/** The run of `listen()` that is going on, with its timer once the beat is known. @type {{ timer?: HSTimer } | null} */
let listening = null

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

    /**
     * The name of the band at the `concert` when `play()` gets no text.
     * @type {string}
     */
    concert: "The Beavers",

    /**
     * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
     * `tap()` and `listen()` set it.
     * @type {number}
     */
    bpm: 120,

    /**
     * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
     * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
     * early, make it larger.
     * @type {number}
     */
    soundDelay: 0,

    // `icon`, an SF Symbol, and `keywords`, other words that find the action, are for a launcher.
    bindings: {
        /** Throws confetti up from the lower corners. */
        confetti: {
            pressed: () => play("confetti"), message: "Confetti",
            icon: { symbol: "party.popper" }, keywords: ["party", "celebrate", "hooray"],
        },
        /** Lets ten rockets climb and burst over a dark sky. */
        fireworks: {
            pressed: () => play("fireworks"), message: "Fireworks",
            icon: { symbol: "fireworks" }, keywords: ["party", "celebrate", "new year"],
        },
        /** Lets snow fall. */
        snow: {
            pressed: () => play("snow"), message: "Snow",
            icon: { symbol: "cloud.snow" }, keywords: ["winter", "christmas", "weather"],
        },
        /** Lets rain fall. */
        rain: {
            pressed: () => play("rain"), message: "Rain",
            icon: { symbol: "cloud.rain" }, keywords: ["weather"],
        },
        /** Plays a storm with three strikes of lightning. */
        thunder: {
            pressed: () => play("thunder"), message: "Thunderstorm",
            icon: { symbol: "cloud.bolt.rain" }, keywords: ["lightning", "storm", "weather"],
        },
        /** Lets the emoji of the setting `emoji` fall. */
        emoji: {
            pressed: () => play("emoji"), message: "Emoji Rain",
            icon: { symbol: "face.smiling" }, keywords: ["balloons", "hearts", "party"],
        },
        /** Lets a flock of birds fly over the screen. */
        birds: {
            pressed: () => play("birds"), message: "Flock of Birds",
            icon: { symbol: "bird" }, keywords: ["animals", "fly"],
        },
        /** Lets some horses gallop along the lower edge. */
        horses: {
            pressed: () => play("horses"), message: "Galloping Horses",
            icon: { symbol: "figure.equestrian.sports" }, keywords: ["animals", "gallop"],
        },
        /** Lets six horses with jockeys race along the lower edge. */
        horserace: {
            pressed: () => play("horserace"), message: "Horse Race",
            icon: { symbol: "flag.checkered" }, keywords: ["horses", "jockey", "derby", "gallop", "animals"],
        },
        /** Lets six greyhounds race after a lure. */
        dograce: {
            pressed: () => play("dograce"), message: "Greyhound Race",
            icon: { symbol: "dog" }, keywords: ["dogs", "race", "greyhounds", "hare", "animals"],
        },
        /** Lets a beaver walk along the lower edge. */
        beaver: {
            pressed: () => play("beaver"), message: "Beaver",
            icon: { symbol: "pawprint" }, keywords: ["animals"],
        },
        /** Lets some people walk along the lower edge, and wave. */
        people: {
            pressed: () => play("people"), message: "People Walking By",
            icon: { symbol: "figure.walk" }, keywords: ["crowd", "wave"],
        },
        /** Lets people run along the lower edge. */
        runners: {
            pressed: () => play("runners"), message: "Runners",
            icon: { symbol: "figure.run" }, keywords: ["people", "run", "race", "hurry"],
        },
        /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
        disco: {
            pressed: () => play("disco"), message: "Disco",
            icon: { symbol: "music.note" }, keywords: ["dance", "party", "music", "ball", "lights", "dj"],
        },
        /** Lets a rock band play on a stage, before a crowd. */
        concert: {
            pressed: () => play("concert"), message: "Concert",
            icon: { symbol: "guitars" }, keywords: ["band", "rock", "music", "stage", "drums", "party"],
        },
        /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
        tap: {
            pressed: () => tap(), message: "Tap the Beat",
            icon: { symbol: "metronome" }, keywords: ["disco", "tempo", "bpm", "music"],
        },
        /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
        listen: {
            pressed: () => listen(), message: "Dance to the Music",
            icon: { symbol: "ear" }, keywords: ["disco", "tempo", "bpm", "beat", "listen", "spotify"],
        },
        /** Listens in the same way, and starts the concert. */
        listenConcert: {
            pressed: () => listen("concert"), message: "Concert to the Music",
            icon: { symbol: "music.mic" }, keywords: ["band", "rock", "tempo", "bpm", "beat", "listen", "spotify"],
        },
        /** Lets people run in, dance in a row and run on. */
        dancers: {
            pressed: () => play("dancers"), message: "Dancers",
            icon: { symbol: "figure.dance" }, keywords: ["people", "dance", "party", "disco"],
        },
        /** Lets people protest before a line of police, with slogans and flying tomatoes. */
        protest: {
            pressed: () => play("protest"), message: "Protest",
            icon: { symbol: "megaphone" }, keywords: ["demonstration", "police", "tomato", "slogans"],
        },
        /** Lets a dog run after a cat. */
        chase: {
            pressed: () => play("chase"), message: "Dog Chases Cat",
            icon: { symbol: "cat" }, keywords: ["animals"],
        },
        /** Lets someone give a present to someone else. */
        gift: {
            pressed: () => play("gift"), message: "Gift",
            icon: { symbol: "gift" }, keywords: ["present", "birthday"],
        },
        /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
        zoo: {
            pressed: () => play("zoo"), message: "Zoo",
            icon: { symbol: "pawprint.fill" }, keywords: ["animals", "elephant", "giraffe", "lion", "kangaroo", "crocodile", "penguin", "rabbit", "fish"],
        },
        /** Lets a rocket take off out of its smoke. */
        rocket: {
            pressed: () => play("rocket"), message: "Rocket",
            icon: { symbol: "airplane.departure" }, keywords: ["launch", "space", "take off", "ship it"],
        },
        /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
        banner: {
            pressed: () => play("banner"), message: "Banner",
            icon: { symbol: "flag" }, keywords: ["birthday", "congratulations", "sign", "band"],
        },
    },

    play, tap, listen, stop, shutdown,
}

/**
 * Plays an effect once, or a scene: a list of effects, each with its `name`, its options and `at`,
 * the seconds after which it starts. With `when`, it waits first for the one before it in the list:
 * `"middle"` until that is in the middle of the screen, `"end"` until it is over. It throws an error
 * for a name it does not know.
 *
 * The options are `text`, what falls in `"emoji"`, stands on the `"banner"` or is
 * demanded in the `"protest"` (with `|` between the slogans), is the `"gift"`, or the name of the band at the `"concert"`, in place of the
 * settings, `type`, how the banner comes: `"signs"`, `"cloth"`, `"bunting"` or `"plane"`, or how the gift gets to
 * the other one: `"hand"` or `"found"`, or which animals of the zoo come: `"giraffe"`,
 * `"elephant"`, `"lion"`, `"kangaroo"`, `"fish"`, `"penguin"`, `"crocodile"` or `"rabbit"`
 * in place of some of each, `style`, how people look: `"drawn"`, or `"paper"` for ones that
 * are cut out of paper, or the birds: `"drawn"`, `"paper"`, `"parrot"`, `"gull"`, `"swan"` or
 * `"goose"`, `colors`, those of the banner: `"party"`, `"pastel"`, `"gold"` or `"forest"`,
 * `bpm`, the tempo of `"disco"`, `"concert"` and `"dancers"` in beats per minute, `band`, whether
 * musicians walk in front of the people with the banner (they do unless it is `false`), and
 * `screen`, the `HSScreen` to play on, in place of the one with the keyboard focus. A scene takes
 * `screen` only.
 * @param {string | { name: string, at?: number, when?: "middle" | "end", text?: string, type?: string, band?: boolean, style?: string, colors?: string, bpm?: number }[]} what `"confetti"`, `"fireworks"`, `"snow"`, `"rain"`, `"thunder"`, `"emoji"`, `"birds"`, `"horses"`, `"horserace"`, `"dograce"`, `"beaver"`, `"people"`, `"runners"`, `"disco"`, `"concert"`, `"dancers"`, `"protest"`, `"chase"`, `"gift"`, `"zoo"`, `"rocket"` or `"banner"`, or a list
 * @param {{ text?: string, type?: string, band?: boolean, style?: string, colors?: string, bpm?: number, screen?: HSScreen }} [options] What is shown, and where
 * @returns {typeof effects} The Spoon, so calls can be chained
 */
function play(what, options = {}) {
    const wanted = typeof what === "string" ? [{ name: what, text: options.text, type: options.type, band: options.band, style: options.style, colors: options.colors, bpm: options.bpm }] : what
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
    const act = scene(allowed.map(({ name, at, when, text, type, band, style, colors, bpm }) => {
        const cast = known[name]({ w, h }, Math.random, { text: text ?? effects[name], type, band, style, colors, bpm: bpm ?? effects.bpm })
        return { ...cast, at, when }
    }), { w, h })
    if (!act.elements.length) return effects

    const run = { names: allowed.map(({ name }) => name), stop: player.play(act, { x, y, w, h }, () => playing.delete(run)) }
    playing.add(run)
    return effects
}

/**
 * Takes one beat of the song that you hear. After eight of them in time it sets `bpm`, and starts a
 * disco on that beat. After a pause of 1.6 seconds it begins to count anew.
 * @returns {typeof effects} The Spoon, so calls can be chained
 */
function tap() {
    const bpm = tapped(hs.timer.secondsSinceEpoch())
    if (bpm === null) return effects
    effects.bpm = bpm
    return play("disco")
}

/**
 * Listens for nine seconds to what the Mac plays, from any app, then sets `bpm` and starts a disco, or the effect that you name, on
 * the beat. It says so on the screen when it hears no clear beat. No sound is kept.
 *
 * It needs the permission Screen & System Audio Recording for Hammerspoon 2, and the Xcode command line
 * tools, with which it builds a small program the first time. A slow or fast song may be counted twice
 * as fast or half as fast. `stop()` ends it.
 * @param {string} [name] The effect to start, such as `"concert"`
 * @returns {typeof effects} The Spoon, so calls can be chained
 */
function listen(name = "disco") {
    if (listening) return effects
    if (!Object.hasOwn(known, name)) throw new Error(`ScreenEffects: there is no effect "${name}"`)
    const run = listening = /** @type {{ timer?: HSTimer }} */ ({})
    const say = (message) => { hs.ui.alert(message).show() }
    const end = (message) => {
        if (listening !== run) return
        listening = null
        if (message) say(message)
    }
    say("Listening to the music…")
    ear.hear(LISTEN).then(({ at, hits, middles }) => {
        if (listening !== run) return
        const found = beatIn(hits, middles, ear.STEP)
        if (!found) return end("No clear beat was heard")
        effects.bpm = found.bpm
        const beat = beatOf(found.bpm)
        const since = hs.timer.secondsSinceEpoch() + DRAWING - at - found.first - effects.soundDelay
        run.timer = hs.timer.doAfter(Math.ceil(since / beat) * beat - since, () => {
            end()
            play(name)
        })
    }).catch((error) => end(error.message))
    return effects
}

function isPlaying(name) {
    return [...playing].some(({ names }) => names.includes(name))
}

/**
 * Ends every effect that is playing, and `listen()`, at once. Does nothing if there is none.
 * @returns {typeof effects} The Spoon, so calls can be chained
 */
function stop() {
    for (const run of [...playing]) run.stop()
    listening?.timer?.stop()
    listening = null
    return effects
}

/**
 * Ends every effect. Called by Hammerspoon 2 when your config is reloaded or it quits.
 */
function shutdown() {
    stop()
}
