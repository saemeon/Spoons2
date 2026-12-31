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
    bindings: {
        /** Throws confetti up from the lower corners. */
        confetti: () => {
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
            bindings: {
                /** Throws confetti up from the lower corners. */
                confetti: () => /*elided*/ any;
                /** Lets ten rockets climb and burst over a dark sky. */
                fireworks: () => /*elided*/ any;
                /** Lets snow fall. */
                snow: () => /*elided*/ any;
                /** Lets rain fall. */
                rain: () => /*elided*/ any;
                /** Plays a storm with three strikes of lightning. */
                thunder: () => /*elided*/ any;
                /** Lets the emoji of the setting `emoji` fall. */
                emoji: () => /*elided*/ any;
                /** Lets a flock of birds fly over the screen. */
                birds: () => /*elided*/ any;
                /** Lets some horses gallop along the lower edge. */
                horses: () => /*elided*/ any;
                /** Lets a beaver walk along the lower edge. */
                beaver: () => /*elided*/ any;
                /** Lets some people walk along the lower edge, and wave. */
                people: () => /*elided*/ any;
                /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                protest: () => /*elided*/ any;
                /** Lets a dog run after a cat. */
                chase: () => /*elided*/ any;
                /** Lets someone give a present to someone else. */
                gift: () => /*elided*/ any;
                /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                banner: () => /*elided*/ any;
            };
            play: typeof play;
            stop: typeof stop;
            shutdown: typeof shutdown;
        };
        /** Lets ten rockets climb and burst over a dark sky. */
        fireworks: () => {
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
            bindings: {
                /** Throws confetti up from the lower corners. */
                confetti: () => any;
                /** Lets ten rockets climb and burst over a dark sky. */
                fireworks: () => any;
                /** Lets snow fall. */
                snow: () => any;
                /** Lets rain fall. */
                rain: () => any;
                /** Plays a storm with three strikes of lightning. */
                thunder: () => any;
                /** Lets the emoji of the setting `emoji` fall. */
                emoji: () => any;
                /** Lets a flock of birds fly over the screen. */
                birds: () => any;
                /** Lets some horses gallop along the lower edge. */
                horses: () => any;
                /** Lets a beaver walk along the lower edge. */
                beaver: () => any;
                /** Lets some people walk along the lower edge, and wave. */
                people: () => any;
                /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                protest: () => any;
                /** Lets a dog run after a cat. */
                chase: () => any;
                /** Lets someone give a present to someone else. */
                gift: () => any;
                /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                banner: () => any;
            };
            play: typeof play;
            stop: typeof stop;
            shutdown: typeof shutdown;
        };
        /** Lets snow fall. */
        snow: () => {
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
            bindings: {
                /** Throws confetti up from the lower corners. */
                confetti: () => any;
                /** Lets ten rockets climb and burst over a dark sky. */
                fireworks: () => any;
                /** Lets snow fall. */
                snow: () => any;
                /** Lets rain fall. */
                rain: () => any;
                /** Plays a storm with three strikes of lightning. */
                thunder: () => any;
                /** Lets the emoji of the setting `emoji` fall. */
                emoji: () => any;
                /** Lets a flock of birds fly over the screen. */
                birds: () => any;
                /** Lets some horses gallop along the lower edge. */
                horses: () => any;
                /** Lets a beaver walk along the lower edge. */
                beaver: () => any;
                /** Lets some people walk along the lower edge, and wave. */
                people: () => any;
                /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                protest: () => any;
                /** Lets a dog run after a cat. */
                chase: () => any;
                /** Lets someone give a present to someone else. */
                gift: () => any;
                /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                banner: () => any;
            };
            play: typeof play;
            stop: typeof stop;
            shutdown: typeof shutdown;
        };
        /** Lets rain fall. */
        rain: () => {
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
            bindings: {
                /** Throws confetti up from the lower corners. */
                confetti: () => any;
                /** Lets ten rockets climb and burst over a dark sky. */
                fireworks: () => any;
                /** Lets snow fall. */
                snow: () => any;
                /** Lets rain fall. */
                rain: () => any;
                /** Plays a storm with three strikes of lightning. */
                thunder: () => any;
                /** Lets the emoji of the setting `emoji` fall. */
                emoji: () => any;
                /** Lets a flock of birds fly over the screen. */
                birds: () => any;
                /** Lets some horses gallop along the lower edge. */
                horses: () => any;
                /** Lets a beaver walk along the lower edge. */
                beaver: () => any;
                /** Lets some people walk along the lower edge, and wave. */
                people: () => any;
                /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                protest: () => any;
                /** Lets a dog run after a cat. */
                chase: () => any;
                /** Lets someone give a present to someone else. */
                gift: () => any;
                /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                banner: () => any;
            };
            play: typeof play;
            stop: typeof stop;
            shutdown: typeof shutdown;
        };
        /** Plays a storm with three strikes of lightning. */
        thunder: () => {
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
            bindings: {
                /** Throws confetti up from the lower corners. */
                confetti: () => any;
                /** Lets ten rockets climb and burst over a dark sky. */
                fireworks: () => any;
                /** Lets snow fall. */
                snow: () => any;
                /** Lets rain fall. */
                rain: () => any;
                /** Plays a storm with three strikes of lightning. */
                thunder: () => any;
                /** Lets the emoji of the setting `emoji` fall. */
                emoji: () => any;
                /** Lets a flock of birds fly over the screen. */
                birds: () => any;
                /** Lets some horses gallop along the lower edge. */
                horses: () => any;
                /** Lets a beaver walk along the lower edge. */
                beaver: () => any;
                /** Lets some people walk along the lower edge, and wave. */
                people: () => any;
                /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                protest: () => any;
                /** Lets a dog run after a cat. */
                chase: () => any;
                /** Lets someone give a present to someone else. */
                gift: () => any;
                /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                banner: () => any;
            };
            play: typeof play;
            stop: typeof stop;
            shutdown: typeof shutdown;
        };
        /** Lets the emoji of the setting `emoji` fall. */
        emoji: () => {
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
            bindings: {
                /** Throws confetti up from the lower corners. */
                confetti: () => any;
                /** Lets ten rockets climb and burst over a dark sky. */
                fireworks: () => any;
                /** Lets snow fall. */
                snow: () => any;
                /** Lets rain fall. */
                rain: () => any;
                /** Plays a storm with three strikes of lightning. */
                thunder: () => any;
                /** Lets the emoji of the setting `emoji` fall. */
                emoji: () => any;
                /** Lets a flock of birds fly over the screen. */
                birds: () => any;
                /** Lets some horses gallop along the lower edge. */
                horses: () => any;
                /** Lets a beaver walk along the lower edge. */
                beaver: () => any;
                /** Lets some people walk along the lower edge, and wave. */
                people: () => any;
                /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                protest: () => any;
                /** Lets a dog run after a cat. */
                chase: () => any;
                /** Lets someone give a present to someone else. */
                gift: () => any;
                /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                banner: () => any;
            };
            play: typeof play;
            stop: typeof stop;
            shutdown: typeof shutdown;
        };
        /** Lets a flock of birds fly over the screen. */
        birds: () => {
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
            bindings: {
                /** Throws confetti up from the lower corners. */
                confetti: () => any;
                /** Lets ten rockets climb and burst over a dark sky. */
                fireworks: () => any;
                /** Lets snow fall. */
                snow: () => any;
                /** Lets rain fall. */
                rain: () => any;
                /** Plays a storm with three strikes of lightning. */
                thunder: () => any;
                /** Lets the emoji of the setting `emoji` fall. */
                emoji: () => any;
                /** Lets a flock of birds fly over the screen. */
                birds: () => any;
                /** Lets some horses gallop along the lower edge. */
                horses: () => any;
                /** Lets a beaver walk along the lower edge. */
                beaver: () => any;
                /** Lets some people walk along the lower edge, and wave. */
                people: () => any;
                /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                protest: () => any;
                /** Lets a dog run after a cat. */
                chase: () => any;
                /** Lets someone give a present to someone else. */
                gift: () => any;
                /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                banner: () => any;
            };
            play: typeof play;
            stop: typeof stop;
            shutdown: typeof shutdown;
        };
        /** Lets some horses gallop along the lower edge. */
        horses: () => {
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
            bindings: {
                /** Throws confetti up from the lower corners. */
                confetti: () => any;
                /** Lets ten rockets climb and burst over a dark sky. */
                fireworks: () => any;
                /** Lets snow fall. */
                snow: () => any;
                /** Lets rain fall. */
                rain: () => any;
                /** Plays a storm with three strikes of lightning. */
                thunder: () => any;
                /** Lets the emoji of the setting `emoji` fall. */
                emoji: () => any;
                /** Lets a flock of birds fly over the screen. */
                birds: () => any;
                /** Lets some horses gallop along the lower edge. */
                horses: () => any;
                /** Lets a beaver walk along the lower edge. */
                beaver: () => any;
                /** Lets some people walk along the lower edge, and wave. */
                people: () => any;
                /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                protest: () => any;
                /** Lets a dog run after a cat. */
                chase: () => any;
                /** Lets someone give a present to someone else. */
                gift: () => any;
                /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                banner: () => any;
            };
            play: typeof play;
            stop: typeof stop;
            shutdown: typeof shutdown;
        };
        /** Lets a beaver walk along the lower edge. */
        beaver: () => {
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
            bindings: {
                /** Throws confetti up from the lower corners. */
                confetti: () => any;
                /** Lets ten rockets climb and burst over a dark sky. */
                fireworks: () => any;
                /** Lets snow fall. */
                snow: () => any;
                /** Lets rain fall. */
                rain: () => any;
                /** Plays a storm with three strikes of lightning. */
                thunder: () => any;
                /** Lets the emoji of the setting `emoji` fall. */
                emoji: () => any;
                /** Lets a flock of birds fly over the screen. */
                birds: () => any;
                /** Lets some horses gallop along the lower edge. */
                horses: () => any;
                /** Lets a beaver walk along the lower edge. */
                beaver: () => any;
                /** Lets some people walk along the lower edge, and wave. */
                people: () => any;
                /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                protest: () => any;
                /** Lets a dog run after a cat. */
                chase: () => any;
                /** Lets someone give a present to someone else. */
                gift: () => any;
                /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                banner: () => any;
            };
            play: typeof play;
            stop: typeof stop;
            shutdown: typeof shutdown;
        };
        /** Lets some people walk along the lower edge, and wave. */
        people: () => {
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
            bindings: {
                /** Throws confetti up from the lower corners. */
                confetti: () => any;
                /** Lets ten rockets climb and burst over a dark sky. */
                fireworks: () => any;
                /** Lets snow fall. */
                snow: () => any;
                /** Lets rain fall. */
                rain: () => any;
                /** Plays a storm with three strikes of lightning. */
                thunder: () => any;
                /** Lets the emoji of the setting `emoji` fall. */
                emoji: () => any;
                /** Lets a flock of birds fly over the screen. */
                birds: () => any;
                /** Lets some horses gallop along the lower edge. */
                horses: () => any;
                /** Lets a beaver walk along the lower edge. */
                beaver: () => any;
                /** Lets some people walk along the lower edge, and wave. */
                people: () => any;
                /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                protest: () => any;
                /** Lets a dog run after a cat. */
                chase: () => any;
                /** Lets someone give a present to someone else. */
                gift: () => any;
                /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                banner: () => any;
            };
            play: typeof play;
            stop: typeof stop;
            shutdown: typeof shutdown;
        };
        /** Lets people protest before a line of police, with slogans and flying tomatoes. */
        protest: () => {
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
            bindings: {
                /** Throws confetti up from the lower corners. */
                confetti: () => any;
                /** Lets ten rockets climb and burst over a dark sky. */
                fireworks: () => any;
                /** Lets snow fall. */
                snow: () => any;
                /** Lets rain fall. */
                rain: () => any;
                /** Plays a storm with three strikes of lightning. */
                thunder: () => any;
                /** Lets the emoji of the setting `emoji` fall. */
                emoji: () => any;
                /** Lets a flock of birds fly over the screen. */
                birds: () => any;
                /** Lets some horses gallop along the lower edge. */
                horses: () => any;
                /** Lets a beaver walk along the lower edge. */
                beaver: () => any;
                /** Lets some people walk along the lower edge, and wave. */
                people: () => any;
                /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                protest: () => any;
                /** Lets a dog run after a cat. */
                chase: () => any;
                /** Lets someone give a present to someone else. */
                gift: () => any;
                /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                banner: () => any;
            };
            play: typeof play;
            stop: typeof stop;
            shutdown: typeof shutdown;
        };
        /** Lets a dog run after a cat. */
        chase: () => {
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
            bindings: {
                /** Throws confetti up from the lower corners. */
                confetti: () => any;
                /** Lets ten rockets climb and burst over a dark sky. */
                fireworks: () => any;
                /** Lets snow fall. */
                snow: () => any;
                /** Lets rain fall. */
                rain: () => any;
                /** Plays a storm with three strikes of lightning. */
                thunder: () => any;
                /** Lets the emoji of the setting `emoji` fall. */
                emoji: () => any;
                /** Lets a flock of birds fly over the screen. */
                birds: () => any;
                /** Lets some horses gallop along the lower edge. */
                horses: () => any;
                /** Lets a beaver walk along the lower edge. */
                beaver: () => any;
                /** Lets some people walk along the lower edge, and wave. */
                people: () => any;
                /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                protest: () => any;
                /** Lets a dog run after a cat. */
                chase: () => any;
                /** Lets someone give a present to someone else. */
                gift: () => any;
                /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                banner: () => any;
            };
            play: typeof play;
            stop: typeof stop;
            shutdown: typeof shutdown;
        };
        /** Lets someone give a present to someone else. */
        gift: () => {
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
            bindings: {
                /** Throws confetti up from the lower corners. */
                confetti: () => any;
                /** Lets ten rockets climb and burst over a dark sky. */
                fireworks: () => any;
                /** Lets snow fall. */
                snow: () => any;
                /** Lets rain fall. */
                rain: () => any;
                /** Plays a storm with three strikes of lightning. */
                thunder: () => any;
                /** Lets the emoji of the setting `emoji` fall. */
                emoji: () => any;
                /** Lets a flock of birds fly over the screen. */
                birds: () => any;
                /** Lets some horses gallop along the lower edge. */
                horses: () => any;
                /** Lets a beaver walk along the lower edge. */
                beaver: () => any;
                /** Lets some people walk along the lower edge, and wave. */
                people: () => any;
                /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                protest: () => any;
                /** Lets a dog run after a cat. */
                chase: () => any;
                /** Lets someone give a present to someone else. */
                gift: () => any;
                /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                banner: () => any;
            };
            play: typeof play;
            stop: typeof stop;
            shutdown: typeof shutdown;
        };
        /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
        banner: () => {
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
            bindings: {
                /** Throws confetti up from the lower corners. */
                confetti: () => any;
                /** Lets ten rockets climb and burst over a dark sky. */
                fireworks: () => any;
                /** Lets snow fall. */
                snow: () => any;
                /** Lets rain fall. */
                rain: () => any;
                /** Plays a storm with three strikes of lightning. */
                thunder: () => any;
                /** Lets the emoji of the setting `emoji` fall. */
                emoji: () => any;
                /** Lets a flock of birds fly over the screen. */
                birds: () => any;
                /** Lets some horses gallop along the lower edge. */
                horses: () => any;
                /** Lets a beaver walk along the lower edge. */
                beaver: () => any;
                /** Lets some people walk along the lower edge, and wave. */
                people: () => any;
                /** Lets people protest before a line of police, with slogans and flying tomatoes. */
                protest: () => any;
                /** Lets a dog run after a cat. */
                chase: () => any;
                /** Lets someone give a present to someone else. */
                gift: () => any;
                /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
                banner: () => any;
            };
            play: typeof play;
            stop: typeof stop;
            shutdown: typeof shutdown;
        };
    };
    play: typeof play;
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
    bindings: {
        /** Throws confetti up from the lower corners. */
        confetti: () => /*elided*/ any;
        /** Lets ten rockets climb and burst over a dark sky. */
        fireworks: () => /*elided*/ any;
        /** Lets snow fall. */
        snow: () => /*elided*/ any;
        /** Lets rain fall. */
        rain: () => /*elided*/ any;
        /** Plays a storm with three strikes of lightning. */
        thunder: () => /*elided*/ any;
        /** Lets the emoji of the setting `emoji` fall. */
        emoji: () => /*elided*/ any;
        /** Lets a flock of birds fly over the screen. */
        birds: () => /*elided*/ any;
        /** Lets some horses gallop along the lower edge. */
        horses: () => /*elided*/ any;
        /** Lets a beaver walk along the lower edge. */
        beaver: () => /*elided*/ any;
        /** Lets some people walk along the lower edge, and wave. */
        people: () => /*elided*/ any;
        /** Lets people protest before a line of police, with slogans and flying tomatoes. */
        protest: () => /*elided*/ any;
        /** Lets a dog run after a cat. */
        chase: () => /*elided*/ any;
        /** Lets someone give a present to someone else. */
        gift: () => /*elided*/ any;
        /** Lets people carry the text of the setting `banner` over the screen, behind a band. */
        banner: () => /*elided*/ any;
    };
    play: typeof play;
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
declare function play(what: string | {
    name: string;
    at?: number;
    when?: "middle" | "end";
    text?: string;
    type?: string;
    band?: boolean;
    style?: string;
}[], options?: {
    text?: string;
    type?: string;
    band?: boolean;
    style?: string;
    screen?: HSScreen;
}): typeof effects;
/**
 * Ends every effect that is playing, at once. Does nothing if there is none.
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
