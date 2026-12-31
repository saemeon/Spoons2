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
declare const _exports: {
    /**
     * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
     * @type {string}
     */
    emoji: string;
    bindings: {
        /** Throws confetti up from the lower corners. */
        confetti: () => {
            /**
             * What falls in `emoji` when `play()` gets no text. Each sign of it is one emoji.
             * @type {string}
             */
            emoji: string;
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
    };
    play: typeof play;
    stop: typeof stop;
    shutdown: typeof shutdown;
};
/**
 * Plays an effect once. It throws an error for a name it does not know.
 *
 * The options are `text`, the emoji that fall in `"emoji"`, in place of the setting `emoji`, and
 * `screen`, the `HSScreen` to play on, in place of the one with the keyboard focus.
 * @param {string} name `"confetti"`, `"fireworks"`, `"snow"`, `"rain"`, `"thunder"`, `"emoji"`, `"birds"`, `"horses"` or `"beaver"`
 * @param {{ text?: string, screen?: HSScreen }} [options] What falls, and where
 * @returns {typeof effects} The Spoon, so calls can be chained
 */
declare function play(name: string, options?: {
    text?: string;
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
