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
declare const _exports: {
    /**
     * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
     * @type {string}
     */
    emoji: string;
    /**
     * What stands on `banner` when `play()` gets no text.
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
                 * What stands on `banner` when `play()` gets no text.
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
                    /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                    banner: {
                        pressed: () => /*elided*/ any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                play: typeof play;
                tap: typeof tap;
                listen: typeof listen;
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
                 * What stands on `banner` when `play()` gets no text.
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
                    /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                    banner: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                play: typeof play;
                tap: typeof tap;
                listen: typeof listen;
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
                 * What stands on `banner` when `play()` gets no text.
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
                    /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                    banner: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                play: typeof play;
                tap: typeof tap;
                listen: typeof listen;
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
                 * What stands on `banner` when `play()` gets no text.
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
                    /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                    banner: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                play: typeof play;
                tap: typeof tap;
                listen: typeof listen;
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
                 * What stands on `banner` when `play()` gets no text.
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
                    /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                    banner: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                play: typeof play;
                tap: typeof tap;
                listen: typeof listen;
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
                 * What stands on `banner` when `play()` gets no text.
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
                    /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                    banner: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                play: typeof play;
                tap: typeof tap;
                listen: typeof listen;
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
                 * What stands on `banner` when `play()` gets no text.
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
                    /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                    banner: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                play: typeof play;
                tap: typeof tap;
                listen: typeof listen;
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
                 * What stands on `banner` when `play()` gets no text.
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
                    /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                    banner: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                play: typeof play;
                tap: typeof tap;
                listen: typeof listen;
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
                 * What stands on `banner` when `play()` gets no text.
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
                    /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                    banner: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                play: typeof play;
                tap: typeof tap;
                listen: typeof listen;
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
                 * What stands on `banner` when `play()` gets no text.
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
                    /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                    banner: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                play: typeof play;
                tap: typeof tap;
                listen: typeof listen;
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
                 * What stands on `banner` when `play()` gets no text.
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
                    /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                    banner: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                play: typeof play;
                tap: typeof tap;
                listen: typeof listen;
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
                 * What stands on `banner` when `play()` gets no text.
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
                    /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                    banner: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                play: typeof play;
                tap: typeof tap;
                listen: typeof listen;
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
                 * What stands on `banner` when `play()` gets no text.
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
                    /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                    banner: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                play: typeof play;
                tap: typeof tap;
                listen: typeof listen;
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
                 * What stands on `banner` when `play()` gets no text.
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
                    /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                    banner: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                play: typeof play;
                tap: typeof tap;
                listen: typeof listen;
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
                 * What stands on `banner` when `play()` gets no text.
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
                    /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                    banner: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                play: typeof play;
                tap: typeof tap;
                listen: typeof listen;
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
                 * What stands on `banner` when `play()` gets no text.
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
                    /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                    banner: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                play: typeof play;
                tap: typeof tap;
                listen: typeof listen;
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
                 * What stands on `banner` when `play()` gets no text.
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
                    /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                    banner: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                play: typeof play;
                tap: typeof tap;
                listen: typeof listen;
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
                 * What stands on `banner` when `play()` gets no text.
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
                    /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                    banner: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                play: typeof play;
                tap: typeof tap;
                listen: typeof listen;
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
                 * What stands on `banner` when `play()` gets no text.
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
                    /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                    banner: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                play: typeof play;
                tap: typeof tap;
                listen: typeof listen;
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
                 * What stands on `banner` when `play()` gets no text.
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
                    /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                    banner: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                play: typeof play;
                tap: typeof tap;
                listen: typeof listen;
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
                 * What stands on `banner` when `play()` gets no text.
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
                    /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                    banner: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                play: typeof play;
                tap: typeof tap;
                listen: typeof listen;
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
                 * What stands on `banner` when `play()` gets no text.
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
                    /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                    banner: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                play: typeof play;
                tap: typeof tap;
                listen: typeof listen;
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
                 * What stands on `banner` when `play()` gets no text.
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
                    /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                    banner: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                play: typeof play;
                tap: typeof tap;
                listen: typeof listen;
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
                 * What stands on `banner` when `play()` gets no text.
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
                    /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                    banner: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                play: typeof play;
                tap: typeof tap;
                listen: typeof listen;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
        /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
        banner: {
            pressed: () => {
                /**
                 * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
                 * @type {string}
                 */
                emoji: string;
                /**
                 * What stands on `banner` when `play()` gets no text.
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
                    /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                    banner: {
                        pressed: () => any;
                        message: string;
                        icon: {
                            symbol: string;
                        };
                        keywords: string[];
                    };
                };
                play: typeof play;
                tap: typeof tap;
                listen: typeof listen;
                stop: typeof stop;
                shutdown: typeof shutdown;
            };
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
    };
    play: typeof play;
    tap: typeof tap;
    listen: typeof listen;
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
     * What stands on `banner` when `play()` gets no text.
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
        /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
        banner: {
            pressed: () => /*elided*/ any;
            message: string;
            icon: {
                symbol: string;
            };
            keywords: string[];
        };
    };
    play: typeof play;
    tap: typeof tap;
    listen: typeof listen;
    stop: typeof stop;
    shutdown: typeof shutdown;
};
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
declare function play(what: string | {
    name: string;
    at?: number;
    when?: "middle" | "end";
    text?: string;
    type?: string;
    band?: boolean;
    style?: string;
    colors?: string;
    bpm?: number;
}[], options?: {
    text?: string;
    type?: string;
    band?: boolean;
    style?: string;
    colors?: string;
    bpm?: number;
    screen?: HSScreen;
}): typeof effects;
/**
 * Takes one beat of the song that you hear. After eight of them in time it sets `bpm`, and starts a
 * disco on that beat. After a pause of 1.6 seconds it begins to count anew.
 * @returns {typeof effects} The Spoon, so calls can be chained
 */
declare function tap(): typeof effects;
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
declare function listen(name?: string): typeof effects;
/**
 * Ends every effect that is playing, and `listen()`, at once. Does nothing if there is none.
 * @returns {typeof effects} The Spoon, so calls can be chained
 */
declare function stop(): typeof effects;
/**
 * Ends every effect. Called by Hammerspoon 2 when your config is reloaded or it quits.
 */
declare function shutdown(): void;

// Adds ScreenEffects to hs.spoons, for configs written in TypeScript. Generated by tools/build.js.
declare global {
    interface HSSpoons { "ScreenEffects": HSSpoonOf<typeof _exports> }
    namespace hs.spoons { const ScreenEffects: HSSpoons["ScreenEffects"] }
}
