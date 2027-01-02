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
declare const _exports: {
    /**
     * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
     * @type {string}
     */
    emoji: string;
    /**
     * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
     * @type {string}
     */
    banner: string;
    /**
     * The slogans of `protest` when `play()` gets no text, with `|` between them.
     * @type {string}
     */
    protest: string;
    /**
     * The present in `gift` when `play()` gets no text. It is one of these emoji.
     * @type {string}
     */
    gift: string;
    /**
     * The name of the band at the `concert` when `play()` gets no text.
     * @type {string}
     */
    concert: string;
    /**
     * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
     * `tap()` and `listen()` set it.
     * @type {number}
     */
    bpm: number;
    /**
     * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
     * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
     * early, make it larger.
     * @type {number}
     */
    soundDelay: number;
    /**
     * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
     * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
     * @type {Record<string, string | Entry[]>}
     */
    clock: Record<string, string | Entry[]>;
    /**
     * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
     * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
     * link too, so it is off at first.
     * @type {boolean}
     */
    links: boolean;
    bindings: {
        /** Throws confetti up from the lower corners. */
        confetti: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets ten rockets climb and burst over a dark sky. */
        fireworks: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets snow fall. */
        snow: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets rain fall. */
        rain: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Plays a storm with three strikes of lightning. */
        thunder: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets the emoji of the setting `emoji` fall. */
        emoji: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets a flock of birds fly over the screen. */
        birds: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets some horses gallop along the lower edge. */
        horses: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets six horses with jockeys race along the lower edge. */
        horserace: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets six greyhounds race after a lure. */
        dograce: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets a beaver walk along the lower edge. */
        beaver: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets some people walk along the lower edge, and wave. */
        people: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets people run along the lower edge. */
        runners: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
        disco: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets a rock band play on a stage, before a crowd. */
        concert: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
        tap: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
        listen: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Listens in the same way, and starts the concert. */
        listenConcert: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets people run in, dance in a row and run on. */
        dancers: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets people protest before a line of police, with slogans and flying tomatoes. */
        protest: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets a dog run after a cat. */
        chase: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets someone give a present to someone else. */
        gift: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
        zoo: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets a rocket take off out of its smoke. */
        rocket: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets balloons rise. One that the mouse touches bursts. */
        balloons: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets hearts rise. */
        hearts: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Throws fruit up, which a quick move of the mouse cuts. */
        fruit: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets much snow fall, which lies on the windows and melts. */
        blizzard: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets a cat run after the mouse. */
        cat: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets animals walk along the upper edges of the windows. */
        rooftops: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets ants and ladybirds walk over the screen. */
        insects: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets a spider spin a web. */
        spider: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets someone break the screen with a stone. It heals. */
        glass: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets termites eat holes into the screen, which close again. */
        termites: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Fills the screen up with beer. */
        beer: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets grass grow, and someone mow it. */
        mower: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets toasters and toast fly by. */
        toasters: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets thin beams of light sweep over a dark screen. */
        lasers: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Darkens the screen but for a light around the mouse. */
        spotlight: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Plays any one of the effects, never the same twice in a row. */
        surprise: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
                 * @type {string}
                 */
                banner: string;
                /**
                 * The slogans of `protest` when `play()` gets no text, with `|` between them.
                 * @type {string}
                 */
                protest: string;
                /**
                 * The present in `gift` when `play()` gets no text. It is one of these emoji.
                 * @type {string}
                 */
                gift: string;
                /**
                 * The name of the band at the `concert` when `play()` gets no text.
                 * @type {string}
                 */
                concert: string;
                /**
                 * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
                 * `tap()` and `listen()` set it.
                 * @type {number}
                 */
                bpm: number;
                /**
                 * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
                 * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
                 * early, make it larger.
                 * @type {number}
                 */
                soundDelay: number;
                /**
                 * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
                 * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
                 * @type {Record<string, string | Entry[]>}
                 */
                clock: Record<string, string | Entry[]>;
                /**
                 * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
                 * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
                 * link too, so it is off at first.
                 * @type {boolean}
                 */
                links: boolean;
                bindings: {
                    /** Throws confetti up from the lower corners. */
                    confetti: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ten rockets climb and burst over a dark sky. */
                    fireworks: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets snow fall. */
                    snow: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets rain fall. */
                    rain: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays a storm with three strikes of lightning. */
                    thunder: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets the emoji of the setting `emoji` fall. */
                    emoji: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a flock of birds fly over the screen. */
                    birds: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some horses gallop along the lower edge. */
                    horses: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six horses with jockeys race along the lower edge. */
                    horserace: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets six greyhounds race after a lure. */
                    dograce: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a beaver walk along the lower edge. */
                    beaver: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets some people walk along the lower edge, and wave. */
                    people: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run along the lower edge. */
                    runners: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
                    disco: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rock band play on a stage, before a crowd. */
                    concert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
                    tap: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
                    listen: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Listens in the same way, and starts the concert. */
                    listenConcert: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people run in, dance in a row and run on. */
                    dancers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                    protest: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a dog run after a cat. */
                    chase: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone give a present to someone else. */
                    gift: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
                    zoo: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a rocket take off out of its smoke. */
                    rocket: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets balloons rise. One that the mouse touches bursts. */
                    balloons: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets hearts rise. */
                    hearts: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Throws fruit up, which a quick move of the mouse cuts. */
                    fruit: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets much snow fall, which lies on the windows and melts. */
                    blizzard: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a cat run after the mouse. */
                    cat: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets animals walk along the upper edges of the windows. */
                    rooftops: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets ants and ladybirds walk over the screen. */
                    insects: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets a spider spin a web. */
                    spider: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets someone break the screen with a stone. It heals. */
                    glass: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets termites eat holes into the screen, which close again. */
                    termites: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Fills the screen up with beer. */
                    beer: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets grass grow, and someone mow it. */
                    mower: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets toasters and toast fly by. */
                    toasters: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Lets thin beams of light sweep over a dark screen. */
                    lasers: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Darkens the screen but for a light around the mouse. */
                    spotlight: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Plays any one of the effects, never the same twice in a row. */
                    surprise: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                    /** Asks for a text, and lets people carry it over the screen, behind a band. */
                    banner: {
                        pressed: () => void;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                /**
                 * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
                 * @param {any} cl What the launcher gives a plugin
                 * @returns {any} The plugin
                 */
                commandLayer: (cl: any) => any;
                play: typeof play;
                askForBanner: typeof askForBanner;
                tap: typeof tap;
                listen: typeof listen;
                start: typeof start;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Asks for a text, and lets people carry it over the screen, behind a band. */
        banner: {
            pressed: () => void;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
    };
    /**
     * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
     * @param {any} cl What the launcher gives a plugin
     * @returns {any} The plugin
     */
    commandLayer: (cl: any) => any;
    play: typeof play;
    askForBanner: typeof askForBanner;
    tap: typeof tap;
    listen: typeof listen;
    start: typeof start;
    stop: typeof stop;
    shutdown: typeof shutdown;
};
export = _exports;
declare const effects: {
    /**
     * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
     * @type {string}
     */
    emoji: string;
    /**
     * What stands on `banner` when `play()` gets no text, and at first in the dialog of `askForBanner()`.
     * @type {string}
     */
    banner: string;
    /**
     * The slogans of `protest` when `play()` gets no text, with `|` between them.
     * @type {string}
     */
    protest: string;
    /**
     * The present in `gift` when `play()` gets no text. It is one of these emoji.
     * @type {string}
     */
    gift: string;
    /**
     * The name of the band at the `concert` when `play()` gets no text.
     * @type {string}
     */
    concert: string;
    /**
     * The tempo of `disco`, `concert` and `dancers` in beats per minute, 40 to 220, when `play()` gets none.
     * `tap()` and `listen()` set it.
     * @type {number}
     */
    bpm: number;
    /**
     * How many seconds later than the Mac your loudspeaker plays, for `listen()`. One over Bluetooth is
     * often about 0.2 seconds late, and one in the network up to some seconds. If the dancers are
     * early, make it larger.
     * @type {number}
     */
    soundDelay: number;
    /**
     * What `start()` plays each day, by the time: the name of an effect, or a scene for `play()`, such as
     * `{ "17:30": "beer", "12:00": [{ name: "zoo", type: "penguin" }] }`.
     * @type {Record<string, string | Entry[]>}
     */
    clock: Record<string, string | Entry[]>;
    /**
     * Whether an effect plays when a link such as `hammerspoon2://screeneffects?play=confetti` is opened,
     * once `start()` was called. The link can also have `text` and `type`. A web page could open such a
     * link too, so it is off at first.
     * @type {boolean}
     */
    links: boolean;
    bindings: {
        /** Throws confetti up from the lower corners. */
        confetti: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets ten rockets climb and burst over a dark sky. */
        fireworks: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets snow fall. */
        snow: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets rain fall. */
        rain: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Plays a storm with three strikes of lightning. */
        thunder: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets the emoji of the setting `emoji` fall. */
        emoji: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets a flock of birds fly over the screen. */
        birds: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets some horses gallop along the lower edge. */
        horses: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets six horses with jockeys race along the lower edge. */
        horserace: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets six greyhounds race after a lure. */
        dograce: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets a beaver walk along the lower edge. */
        beaver: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets some people walk along the lower edge, and wave. */
        people: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets people run along the lower edge. */
        runners: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets a DJ, a crowd and a star in a white suit dance under a disco ball. */
        disco: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets a rock band play on a stage, before a crowd. */
        concert: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** One beat of the song that you hear: press it eight times, and the disco starts in time with it. */
        tap: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Listens for nine seconds to the music that the Mac plays, and starts the disco in time with it. */
        listen: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Listens in the same way, and starts the concert. */
        listenConcert: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets people run in, dance in a row and run on. */
        dancers: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets people protest before a line of police, with slogans and flying tomatoes. */
        protest: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets a dog run after a cat. */
        chase: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets someone give a present to someone else. */
        gift: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets elephants, a giraffe, a lion, kangaroos and other animals cross the screen. */
        zoo: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets a rocket take off out of its smoke. */
        rocket: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets balloons rise. One that the mouse touches bursts. */
        balloons: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets hearts rise. */
        hearts: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Throws fruit up, which a quick move of the mouse cuts. */
        fruit: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets much snow fall, which lies on the windows and melts. */
        blizzard: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets a cat run after the mouse. */
        cat: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets animals walk along the upper edges of the windows. */
        rooftops: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets ants and ladybirds walk over the screen. */
        insects: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets a spider spin a web. */
        spider: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets someone break the screen with a stone. It heals. */
        glass: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets termites eat holes into the screen, which close again. */
        termites: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Fills the screen up with beer. */
        beer: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets grass grow, and someone mow it. */
        mower: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets toasters and toast fly by. */
        toasters: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets thin beams of light sweep over a dark screen. */
        lasers: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Darkens the screen but for a light around the mouse. */
        spotlight: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Plays any one of the effects, never the same twice in a row. */
        surprise: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Asks for a text, and lets people carry it over the screen, behind a band. */
        banner: {
            pressed: () => void;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
    };
    /**
     * What the launcher Command Layer loads with this Spoon: the question for the text of a banner, with presets.
     * @param {any} cl What the launcher gives a plugin
     * @returns {any} The plugin
     */
    commandLayer: (cl: any) => any;
    play: typeof play;
    askForBanner: typeof askForBanner;
    tap: typeof tap;
    listen: typeof listen;
    start: typeof start;
    stop: typeof stop;
    shutdown: typeof shutdown;
};
export type Entry = {
    name: string;
    at?: number;
    when?: "middle" | "end";
    text?: string;
    type?: string;
    band?: boolean;
    style?: string;
    colors?: string;
    bpm?: number;
};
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
declare function play(what: string | Entry[], options?: {
    text?: string;
    type?: string;
    band?: boolean;
    style?: string;
    colors?: string;
    bpm?: number;
    screen?: HSScreen;
}): typeof effects;
/**
 * Asks what a banner says, and plays it: in the launcher Command Layer when it has loaded this Spoon,
 * else in a dialog with the setting `banner` in its field.
 */
declare function askForBanner(): void;
/**
 * Takes one beat of the song that you hear. After eight of them in time it sets `bpm`, and starts a
 * disco on that beat. After a pause of 1.6 seconds it begins to count anew.
 * @returns {typeof effects} The Spoon, so calls can be chained
 */
declare function tap(): typeof effects;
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
declare function listen(name?: string): typeof effects;
/**
 * Lets effects play by themselves: those of the setting `clock` at their times, and with `links` those
 * that a link asks for. Call it again after you have changed one of the two. It throws an error for a time or
 * an effect that it does not know. `shutdown()` ends it, and `stop()` does not.
 * @returns {typeof effects} The Spoon, so calls can be chained
 */
declare function start(): typeof effects;
/**
 * Ends every effect that is playing, and `listen()`, at once. Does nothing if there is none.
 * @returns {typeof effects} The Spoon, so calls can be chained
 */
declare function stop(): typeof effects;
/**
 * Ends every effect, the clock and the links. Called by Hammerspoon 2 when your config is reloaded or it quits.
 */
declare function shutdown(): void;

// Adds ScreenEffects to hs.spoons, for configs written in TypeScript. Generated by tools/build.js.
declare global {
    interface HSSpoons { "ScreenEffects": HSSpoonOf<typeof _exports> }
    namespace hs.spoons { const ScreenEffects: HSSpoons["ScreenEffects"] }
}
