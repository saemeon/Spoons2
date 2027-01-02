/**
 * Plays short effects over the whole screen, for fun or to celebrate something. You go on working under
 * them: an effect takes no clicks and no keys, and it goes away by itself.
 *
 * - **To celebrate:** confetti, fireworks, balloons, hearts, falling emoji, a present, and a banner with your
 *   text that people carry or a plane pulls
 * - **Weather:** snow, rain, a thunderstorm, and a blizzard whose snow lies on your windows
 * - **Animals:** a zoo of eight sorts, a flock of birds, horses, a beaver, a dog that chases a cat, insects, a
 *   spider that spins a web, animals that walk on your windows, and a cat that runs after the mouse
 * - **Races:** horses or greyhounds, with a winner and a cup
 * - **Music:** a disco, a concert and dancers, who can move to the beat of the song that is playing
 * - **People:** passers-by, runners, a protest with your slogans, and someone who mows the lawn
 * - **Nonsense:** a stone that breaks the screen, termites that eat it, beer that fills it, flying toasters, a
 *   rocket, lasers, a spotlight that follows the mouse, and fruit that you slice with it
 *
 * An effect plays on a hotkey, from a launcher or from your code, and `surprise` plays any one of them. Several can play at once, a scene
 * plays some of them at their times, and `start()` plays them at times of the day or when a link is opened.
 * `stop()` ends all at once. The documentation has a table of all 37 effects with their options.
 *
 * Two things need a permission for Hammerspoon 2, and all else works without: Accessibility to find your
 * windows for the snow and the animals on them, and Screen & System Audio Recording to hear the beat of your
 * music. The sound is not kept.
 *
 * ### The effects and their options
 *
 * All options are given to `play()`. Each effect has an action of the same name for a hotkey.
 *
 * | Name | What happens | Options |
 * | --- | --- | --- |
 * | `confetti` | paper flies up from the lower corners | |
 * | `fireworks` | ten rockets burst over a dark sky | |
 * | `balloons` | balloons rise, and one that the mouse touches bursts | |
 * | `hearts` | hearts rise and beat | |
 * | `fruit` | fruit flies up from below, and a quick move of the mouse through one cuts it in two; a sign tells how many you got | |
 * | `emoji` | emoji fall | `text`: which ones |
 * | `gift` | someone gives a present to someone else | `text`: which emoji, `type`: `"hand"`, or `"found"` for one that lies there, `style` |
 * | `banner` | people carry a text, behind a band | `text`, `type`: `"signs"`, `"cloth"`, `"bunting"` or `"plane"`, `colors`: `"party"`, `"pastel"`, `"gold"` or `"forest"`, `band`: `false` for no music, `style` |
 * | `snow`, `rain`, `thunder` | weather | |
 * | `blizzard` | snow lies on the windows, covers the lower part of the screen, and melts | |
 * | `zoo` | animals cross the screen | `type`: only `"giraffe"`, `"elephant"`, `"lion"`, `"kangaroo"`, `"fish"`, `"penguin"`, `"crocodile"` or `"rabbit"` |
 * | `birds` | a flock that flies away from the mouse; geese and swans cross in formation | `style`: `"drawn"`, `"paper"`, `"parrot"`, `"gull"`, `"swan"` or `"goose"` |
 * | `horses`, `beaver`, `chase` | horses gallop, a beaver slaps its tail, a dog runs after a cat | |
 * | `cat` | a cat runs after the mouse, and sits down beside it | |
 * | `rooftops` | animals walk along the upper edges of your windows, and drop from one to the next | |
 * | `insects` | ants on their road, and ladybirds that run away from the mouse | |
 * | `spider` | a spider spins a web, and runs away from the mouse | `type`: `"corner"`, or `"screen"` for a web over all of it |
 * | `horserace`, `dograce` | six race for a cup | |
 * | `disco`, `dancers` | they dance on the beat; the disco has a DJ, a crowd, and a star in a white suit | `bpm`, `style` |
 * | `concert` | a band plays on a stage, before a crowd | `text`: the name of the band, `bpm`, `style` |
 * | `people`, `runners` | they walk or run by | `style` |
 * | `protest` | people shout and throw things, until the police come | `text`: slogans, with `\|` between them, `style` |
 * | `mower` | grass grows, and someone mows it | `style` |
 * | `glass` | someone throws a stone, and the screen breaks and heals again | `style` |
 * | `termites` | they eat holes into the screen, which close again | |
 * | `beer` | the screen fills up with beer, and someone drinks it | |
 * | `toasters` | toasters and toast fly by | |
 * | `rocket` | a rocket takes off | |
 * | `lasers` | thin beams sweep over a dark screen | |
 * | `spotlight` | all is dark but for a light around the mouse | |
 *
 * `style` is how people look: `"drawn"`, or `"paper"` for ones that are cut out of paper. `screen`, an
 * `HSScreen`, is where any effect plays, in place of the screen with the keyboard focus.
 *
 * The name `surprise` stands for any one of them, never the same twice in a row. It takes no options but
 * `screen`, and it can also stand in a scene, in `clock` and in a link.
 *
 * ### Dancing to your music
 *
 * `listen()` hears for nine seconds what the Mac plays, from any app, finds the beat, and starts the
 * disco or the concert on it. No sound is kept. It needs the permission Screen & System Audio Recording for
 * Hammerspoon 2. `tap()` takes the beat from a key instead, which needs no permission.
 *
 * ### What the mouse does
 *
 * Effects take no clicks, but some see where the mouse is: a cat runs after it, a light follows it, birds,
 * ladybirds and a spider run away from it, balloons burst on it, and a quick move cuts fruit.
 *
 * ### Animals and snow on your windows
 *
 * `rooftops` and `blizzard` need the permission Accessibility. Without it they play as if no window were open.
 * They look once where your windows are, when they start. If you move a window after
 * that, the animals and the snow stay where they were.
 *
 * ### The text of a banner
 *
 * The action `banner` asks for the text each time, in a dialog. The launcher Command Layer asks in its own
 * field and offers presets, which are its setting `screeneffects.banners`. `play("banner", { text })` asks nothing.
 *
 * ### Flashing light
 *
 * Fast flashing can harm people with photosensitive epilepsy. So the lights of the disco, the concert, the
 * lasers and the spotlight fade slowly, and only one thunderstorm plays at a time: a second one is left out.
 * This was made with care, but nobody has tested it for safety.
 *
 * @example
 * hs.spoons.use("ScreenEffects", {
 *     config: { emoji: "🎉🥳" },
 *     hotkeys: { confetti: [["cmd", "alt", "ctrl"], "c"], listen: [["cmd", "alt", "ctrl"], "d"] },
 * })
 *
 * // or, from your own code:
 * hs.spoons.use("ScreenEffects", { fn: (spoon) => spoon.play("banner", { text: "Happy Birthday", type: "plane" }) })
 *
 * // or a scene, in which confetti comes when the banner is in the middle:
 * hs.spoons.use("ScreenEffects", {
 *     fn: (spoon) => spoon.play([{ name: "banner", text: "Well done" }, { name: "confetti", when: "middle" }]),
 * })
 *
 * // or by themselves: beer at half past five, and an effect at the end of a long command, with
 * // make; open -g "hammerspoon2://screeneffects?play=confetti"
 * hs.spoons.use("ScreenEffects", { config: { clock: { "17:30": "beer" }, links: true }, start: true })
 */

const { effects: known } = require("./lib/effects.js")
const { scene } = require("./lib/scene.js")
const player = require("./lib/player.js")
const { tapping, beatOf } = require("./lib/beat.js")
const { beatIn } = require("./lib/tempo.js")
const { moments } = require("./lib/moments.js")
const { surprises } = require("./lib/surprise.js")
const ear = require("./lib/host/ear.js")
const windows = require("./lib/host/windows.js")
const { ask } = require("./lib/host/prompt.js")
const layer = require("./lib/commandlayer.js")

// The effects that must not overlap with themselves.
const ALONE = ["thunder"]

/** @type {Set<{ names: string[], stop: () => void }>} */
const playing = new Set()

const tapped = tapping()

// In place of the name of an effect, this one stands for any of them.
const SURPRISE = "surprise"
const surprise = surprises(Object.keys(known), () => Math.random())

// How long the music is heard, and how long before a beat the disco has to be started to be drawn on it.
const LISTEN = 9
const DRAWING = 0.03

/** What asks for the text of a banner in a launcher that has loaded this Spoon. @type {(() => void) | null} */
let askInLauncher = null

/** The run of `listen()` that is going on, with its timer once the beat is known. @type {{ timer?: HSTimer } | null} */
let listening = null

const DAY = 86400

// The host of the links that play an effect
const LINK = "screeneffects"

/** The timers of the clock, and whether links are heard, between `start()` and `shutdown()`. */
const waiting = { /** @type {HSTimer[]} */ timers: [], hasLink: false }

const effects = module.exports = {
    /**
     * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
     * @type {string}
     */
    emoji: "🎉",

    /**
     * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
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

    /**
     * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
     * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
     * @type {Record<string, string | Entry[]>}
     */
    clock: {},

    /**
     * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
     * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
     * link too, so it is off at first.
     * @type {boolean}
     */
    links: false,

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
            icon: { symbol: "face.smiling" }, keywords: ["party", "smiley"],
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
        /** Lets balloons rise. One that the mouse touches bursts. */
        balloons: {
            pressed: () => play("balloons"), message: "Balloons",
            icon: { symbol: "balloon.2" }, keywords: ["party", "birthday", "celebrate"],
        },
        /** Lets hearts rise. */
        hearts: {
            pressed: () => play("hearts"), message: "Hearts",
            icon: { symbol: "heart" }, keywords: ["love", "valentine"],
        },
        /** Throws fruit up, which a quick move of the mouse cuts. */
        fruit: {
            pressed: () => play("fruit"), message: "Slice the Fruit",
            icon: { symbol: "scissors" }, keywords: ["ninja", "game", "cut", "mouse"],
        },
        /** Lets much snow fall, which lies on the windows and melts. */
        blizzard: {
            pressed: () => play("blizzard"), message: "Blizzard",
            icon: { symbol: "wind.snow" }, keywords: ["winter", "snow", "weather"],
        },
        /** Lets a cat run after the mouse. */
        cat: {
            pressed: () => play("cat"), message: "Cat Chases Mouse",
            icon: { symbol: "cat.fill" }, keywords: ["animals", "pointer", "neko"],
        },
        /** Lets animals walk along the upper edges of the windows. */
        rooftops: {
            pressed: () => play("rooftops"), message: "Animals on Windows",
            icon: { symbol: "macwindow" }, keywords: ["animals", "pets", "windows"],
        },
        /** Lets ants and ladybirds walk over the screen. */
        insects: {
            pressed: () => play("insects"), message: "Insects",
            icon: { symbol: "ant" }, keywords: ["animals", "ladybird", "bugs"],
        },
        /** Lets a spider spin a web. */
        spider: {
            pressed: () => play("spider"), message: "Spider Web",
            icon: { symbol: "circle.hexagongrid" }, keywords: ["animals", "halloween", "net"],
        },
        /** Lets someone break the screen with a stone. It heals. */
        glass: {
            pressed: () => play("glass"), message: "Broken Glass",
            icon: { symbol: "burst" }, keywords: ["crack", "stone", "smash", "prank"],
        },
        /** Lets termites eat holes into the screen, which close again. */
        termites: {
            pressed: () => play("termites"), message: "Termites",
            icon: { symbol: "ladybug" }, keywords: ["animals", "holes", "destroy", "prank"],
        },
        /** Fills the screen up with beer. */
        beer: {
            pressed: () => play("beer"), message: "Beer",
            icon: { symbol: "mug" }, keywords: ["cheers", "weekend", "friday", "drink"],
        },
        /** Lets grass grow, and someone mow it. */
        mower: {
            pressed: () => play("mower"), message: "Lawn Mower",
            icon: { symbol: "leaf" }, keywords: ["grass", "garden"],
        },
        /** Lets toasters and toast fly by. */
        toasters: {
            pressed: () => play("toasters"), message: "Flying Toasters",
            icon: { symbol: "frying.pan" }, keywords: ["toast", "breakfast", "retro"],
        },
        /** Lets thin beams of light sweep over a dark screen. */
        lasers: {
            pressed: () => play("lasers"), message: "Lasers",
            icon: { symbol: "rays" }, keywords: ["light", "party"],
        },
        /** Darkens the screen but for a light around the mouse. */
        spotlight: {
            pressed: () => play("spotlight"), message: "Spotlight",
            icon: { symbol: "flashlight.on.fill" }, keywords: ["light", "pointer", "dark"],
        },
        /** Plays any one of the effects, never the same twice in a row. */
        surprise: {
            pressed: () => play("surprise"), message: "Surprise Me",
            icon: { symbol: "dice" }, keywords: ["random", "any", "shuffle"],
        },
        /** Asks for a text, and lets people carry it over the screen, behind a band. */
        banner: {
            pressed: () => askForBanner(), message: "Banner…",
            icon: { symbol: "flag" }, keywords: ["birthday", "congratulations", "sign", "band"],
        },
    },

    /**
     * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
     * @param {any} cl What the launcher gives a plugin
     * @returns {any} The plugin
     */
    commandLayer: (cl) => layer.commandLayer(cl, effects, (asking) => {
        askInLauncher = asking
        return () => { if (askInLauncher === asking) askInLauncher = null }
    }),

    play, askForBanner, tap, listen, start, stop, shutdown,
}

/**
 * One effect of a scene.
 * @typedef {{ name: string, at?: number, when?: "middle" | "end", text?: string, type?: string, band?: boolean, style?: string, colors?: string, bpm?: number }} Entry
 */

/**
 * Plays an effect once, or a scene: a list of effects, each with its `name`, its options and `at`,
 * the seconds after which it starts. With `when`, it waits first for the one before it in the list:
 * `"middle"` until that is in the middle of the screen, `"end"` until it is over. It throws an error
 * for a name it does not know.
 *
 * What each effect takes is in the table "The effects and their options" above. An effect leaves out
 * the options that it does not have. Without a `text` or `bpm`, the setting is used. A scene takes only
 * `screen` here, as each entry has its own options.
 * @param {string | Entry[]} what The name of an effect, such as `"confetti"`, or a list
 * @param {{ text?: string, type?: string, band?: boolean, style?: string, colors?: string, bpm?: number, screen?: HSScreen }} [options] What is shown, and where
 * @returns {typeof effects} The Spoon, so calls can be chained
 */
function play(what, options = {}) {
    const asked = typeof what === "string" ? [{ name: what, text: options.text, type: options.type, band: options.band, style: options.style, colors: options.colors, bpm: options.bpm }] : what
    check(asked)
    // What a surprise shows is not known, so it gets no options.
    const wanted = asked.map((entry) => entry.name === SURPRISE ? { name: surprise(), at: entry.at, when: entry.when } : entry)
    const screen = options.screen ?? hs.screen.main()
    if (!screen) return effects

    const { x, y, w, h } = screen.fullFrame
    const allowed = wanted.filter(({ name }, index) => !ALONE.includes(name) || !(isPlaying(name) || wanted.slice(0, index).some((each) => each.name === name)))
    const act = scene(allowed.map(({ name, at, when, text, type, band, style, colors, bpm }) => {
        const cast = known[name]({ w, h }, Math.random, { text: text ?? effects[name], type, band, style, colors, bpm: bpm ?? effects.bpm, windows: () => windows.frames({ x, y }) })
        return { ...cast, at, when }
    }), { w, h })
    if (!act.elements.length) return effects

    const run = { names: allowed.map(({ name }) => name), stop: player.play(act, { x, y, w, h }, () => playing.delete(run)) }
    playing.add(run)
    return effects
}

/** @param {Entry[]} wanted */
function check(wanted) {
    for (const { name } of wanted) {
        if (name !== SURPRISE && !Object.hasOwn(known, name)) {
            throw new Error(`ScreenEffects: there is no effect "${name}", only ${[...Object.keys(known), SURPRISE].join(", ")}`)
        }
    }
    const unknown = wanted.find(({ when }) => when !== undefined && when !== "middle" && when !== "end")
    if (unknown) throw new Error(`ScreenEffects: "${unknown.when}" is not a time to wait for, only middle, end`)
}

/**
 * Asks what a banner says, and plays it: in the launcher Command Layer when it has loaded this Spoon,
 * else in a dialog with the setting `banner` in its field.
 */
function askForBanner() {
    if (askInLauncher) askInLauncher()
    else ask("What does the banner say?", effects.banner, (text) => { play("banner", { text }) })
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
 * Listens for nine seconds to what the Mac plays, from any app, then sets `bpm` and starts a disco, or the
 * effect that you name, on the beat. It says so on the screen when it hears no clear beat. No sound is kept.
 *
 * It needs the permission Screen & System Audio Recording for Hammerspoon 2, and the Xcode command line
 * tools, with which it builds a small program the first time. A slow or fast song may be counted twice
 * as fast or half as fast. `stop()` ends it.
 * @param {string} [name] The effect to start, such as `"concert"`
 * @returns {typeof effects} The Spoon, so calls can be chained
 */
function listen(name = "disco") {
    if (listening) return effects
    check([{ name }])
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
 * Lets effects play by themselves: those of the setting `clock` at their times, and with `links` those
 * that a link asks for. Call it again after you have changed one of the two. It throws an error for a time or
 * an effect that it does not know. `shutdown()` ends it, and `stop()` does not.
 * @returns {typeof effects} The Spoon, so calls can be chained
 */
function start() {
    const times = moments(effects.clock)
    for (const { what } of times) check(typeof what === "string" ? [{ name: what }] : what)
    rest()
    waiting.timers = times.map(({ seconds, what }) => hs.timer.doAt(seconds, DAY, () => { play(what) }, true))
    if (effects.links) {
        waiting.hasLink = true
        hs.urlevent.bind(LINK, (_, { play: name, text, type }) => { if (name) play(name, { text, type }) })
    }
    return effects
}

/** Ends what `start()` began. */
function rest() {
    for (const timer of waiting.timers) timer.stop()
    waiting.timers = []
    if (waiting.hasLink) hs.urlevent.bind(LINK, null)
    waiting.hasLink = false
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
 * Ends every effect, the clock and the links. Called by Hammerspoon 2 when your config is reloaded or it quits.
 */
function shutdown() {
    stop()
    rest()
}
