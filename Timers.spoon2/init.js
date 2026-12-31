/**
 * Countdown timers in the menu bar, several at once, each with a name. At the end macOS shows a
 * notification and a sound plays. Pomodoro rounds, work and breaks in turn, are one more timer.
 *
 * It keeps the time at which a timer ends. So a timer is right after the Mac was asleep, and it
 * goes on after a reload of your config. Use it with hotkeys, from the menu bar, or from your own
 * code. The notification needs the permission Notifications, which you give in Hammerspoon's
 * settings; the sound plays without it.
 *
 * ### A length
 *
 * | You write | It means |
 * | --- | --- |
 * | `10`, `10 min`, `10m` | 10 minutes |
 * | `1h 30m`, `1h30`, `1.5 hours` | One and a half hours |
 * | `90s` | 90 seconds |
 * | `1:30`, `1:30:00` | Minutes and seconds, or with three numbers also hours, as the time left is shown |
 * | `at 15:30`, `at 3pm` | Until that time, today or else tomorrow |
 *
 * What follows is the name: `10 min tea`. A timer runs for a week at most.
 *
 * ### A timer
 *
 * The methods give a timer as it is at that moment:
 *
 * | Value | What it is |
 * | --- | --- |
 * | `id` | For the methods; `"pomodoro"` for the Pomodoro |
 * | `name` | Its name, or its length when it has none |
 * | `length`, `left` | In seconds |
 * | `isPaused` | true or false |
 * | `end` | When it ends, in milliseconds since 1970, or null while it is paused |
 * | `phase`, `round` | `"work"`, `"shortBreak"` or `"longBreak"`, and 1 for the first round; null for other timers |
 *
 * ### Pomodoro
 *
 * A break begins by itself when the work is over. The next work waits until you resume it, so
 * nothing runs while you are away. After the last round comes the long break, and then round 1.
 *
 * @example
 * hs.spoons.use("Timers", {
 *     config: { sound: "Glass" },
 *     hotkeys: {
 *         start: [["cmd", "alt"], "t"],
 *         pomodoro: [["cmd", "alt"], "p"],
 *     },
 *     start: true,
 * })
 *
 * // or, with a key for a timer you often need, and something of your own at the end:
 * hs.spoons.use("Timers", {
 *     config: { onEnd: (timer) => { if (timer.name === "tea") hs.speech.speak("The tea is ready") } },
 *     fn: (spoon) => { hs.hotkey.bind(["cmd", "alt"], "e", () => spoon.startTimer("4 min tea")) },
 *     start: true,
 * })
 */

const { readLength, clock } = require("./lib/length.js")
const { createTimers } = require("./lib/timers.js")
const words = require("./lib/words.js")
const { createMenuBar } = require("./lib/host/menubar.js")
const mac = require("./lib/host/mac.js")
const layer = require("./lib/commandlayer.js")

const HINT = "Such as 10 min tea, 1h 30m, 90s or at 15:30"

const menuBar = createMenuBar()
/** @type {Set<() => void>} Called when a timer comes, goes, is paused or resumed */
const watchers = new Set()

const timers = createTimers({
    now: mac.now, after: mac.after, load: mac.load, save: mac.save,
    settings: () => spoon,
    onTick: draw,
    onChange() {
        draw()
        for (const changed of watchers) changed()
    },
    onEnd(ended, next, isLate) {
        const { title, body } = words.notice(ended, next, isLate, spoon.rounds)
        mac.notify(title, body, spoon.sound)
        try {
            spoon.onEnd?.(ended)
        } catch (error) {
            console.error(`Timers: onEnd failed: ${error?.message ?? error}`)
        }
    },
})

const spoon = module.exports = {
    /**
     * The sound at the end: a name that `hs.sound.systemSounds()` lists, or `""` for none. It also
     * plays while a Focus holds the notification back.
     * @type {string}
     */
    sound: "Glass",

    /**
     * Shows the time left of the timer that ends next in the menu bar, while there is a timer. Its
     * menu has all of them.
     * @type {boolean}
     */
    menuBar: true,

    /**
     * Called with each timer that ends, a phase of the Pomodoro too, but not with one that you stop
     * or skip.
     * @type {((timer: ReturnType<typeof timers.list>[number]) => void) | null}
     */
    onEnd: null,

    /**
     * The minutes of work in a Pomodoro round.
     * @type {number}
     */
    work: 25,

    /**
     * The minutes of a short break.
     * @type {number}
     */
    shortBreak: 5,

    /**
     * The minutes of the long break.
     * @type {number}
     */
    longBreak: 15,

    /**
     * How many rounds of work there are before the long break.
     * @type {number}
     */
    rounds: 4,

    // `icon`, an SF Symbol, and `keywords`, other words that find the action, are for a launcher.
    bindings: {
        /** Asks for a length and a name, and starts a timer. */
        start: {
            pressed: () => { askForTimer() }, message: "Start Timer…",
            icon: { symbol: "timer" }, keywords: ["countdown", "alarm", "remind"],
        },
        /** Pauses the timer that ends next. When none runs, resumes the one with the least time left. */
        pause: {
            pressed: () => { toggle(timers.list()[0]) }, message: "Pause or Resume Timer",
            icon: { symbol: "playpause" }, keywords: ["countdown", "continue"],
        },
        /** Stops the timer that ends next. */
        stop: {
            pressed: () => { stopTimer(timers.list()[0]?.id) }, message: "Stop Timer",
            icon: { symbol: "stop.circle" }, keywords: ["countdown", "cancel", "end"],
        },
        /** Starts a Pomodoro, and then pauses and resumes it. */
        pomodoro: {
            pressed: () => { toggle(timers.list().find(({ phase }) => phase)) ?? startPomodoro() }, message: "Start, Pause or Resume Pomodoro",
            icon: { symbol: "brain.head.profile" }, keywords: ["focus", "work", "tomato"],
        },
        /** Ends the phase of the Pomodoro and begins the next one. */
        skip: {
            pressed: () => { skipPomodoro() }, message: "Skip Pomodoro Phase",
            icon: { symbol: "forward.end" }, keywords: ["focus", "break", "next"],
        },
        /** Stops the Pomodoro. */
        stopPomodoro: {
            pressed: () => { stopTimer("pomodoro") }, message: "Stop Pomodoro",
            icon: { symbol: "stop.circle" }, keywords: ["focus", "cancel", "end"],
        },
    },

    /**
     * The timers in the launcher Command Layer, from its version 0.114.0: a list with the prefix
     * `timer `, in which a typed length and name starts one. The launcher calls it by itself.
     * Nothing else uses it.
     * @param {any} cl What the launcher gives a plugin
     * @returns {any} The plugin
     */
    commandLayer: (cl) => layer.commandLayer(cl, spoon, {
        now: mac.now,
        watch(changed) {
            watchers.add(changed)
            return () => watchers.delete(changed)
        },
    }),

    start, stop, shutdown, startTimer, askForTimer, pauseTimer, resumeTimer, stopTimer, timers: list, startPomodoro, skipPomodoro,
}

function draw() {
    const [first] = spoon.menuBar ? timers.list() : []
    if (!first) return menuBar.remove()
    menuBar.show(clock(first.left), first.isPaused ? "pause.circle" : "timer", () => words.menu(timers.list(), spoon))
}

const toggle = (timer) => !timer ? null : timer.isPaused ? timers.resume(timer.id) : timers.pause(timer.id)

/**
 * Takes up the timers from before a reload. One that ended meanwhile is told now. The other methods
 * do this too when you did not call it.
 * @returns {typeof spoon} The Spoon, so calls can be chained
 */
function start() {
    timers.start()
    return spoon
}

/**
 * Takes the timers out of the menu bar and tells no end, until `start()` or another method is
 * called. The timers are kept, and their time goes on. To end one, use `stopTimer()`.
 * @returns {typeof spoon} The Spoon, so calls can be chained
 */
function stop() {
    timers.stop()
    menuBar.remove()
    return spoon
}

/**
 * Leaves the timers for the next start. Called by Hammerspoon 2 when your config is reloaded or it
 * quits.
 */
function shutdown() {
    stop()
}

/**
 * Starts a timer. It throws an error for a length that it cannot read.
 * @param {string | number} length A length as described above, such as `"10 min tea"`, or a number of minutes
 * @param {string} [name] What to call it, in place of the name in `length`
 * @returns {ReturnType<typeof timers.add>} The timer
 */
function startTimer(length, name) {
    const read = readLength(String(length), mac.now())
    if (!read) throw new Error(`Timers: "${length}" does not begin with a length. ${HINT}`)
    return timers.add(read.seconds, name || read.name)
}

/**
 * Asks for a length and a name in a dialog, and starts the timer. It asks again when it cannot read
 * the length.
 * @param {string} [text] What stands in the field
 */
function askForTimer(text = "") {
    const question = text ? `“${text}” does not begin with a length` : "How long, and what for?"
    mac.ask(question, HINT, text, (typed) => {
        if (readLength(typed, mac.now())) startTimer(typed)
        else if (typed.trim()) askForTimer(typed.trim())
    })
}

/**
 * Gives the timers, the running ones first, and the one that ends next at the top.
 * @returns {ReturnType<typeof timers.list>} The timers as they are now
 */
function list() {
    return timers.list()
}

/**
 * Pauses a timer.
 * @param {string} id Its `id`
 * @returns {ReturnType<typeof timers.pause>} The timer, or null when none with this `id` runs
 */
function pauseTimer(id) {
    return timers.pause(id)
}

/**
 * Lets a paused timer go on.
 * @param {string} id Its `id`
 * @returns {ReturnType<typeof timers.resume>} The timer, or null when none with this `id` is paused
 */
function resumeTimer(id) {
    return timers.resume(id)
}

/**
 * Ends a timer without a notification.
 * @param {string} id Its `id`
 * @returns {ReturnType<typeof timers.remove>} The timer as it was, or null when there is none with this `id`
 */
function stopTimer(id) {
    return timers.remove(id)
}

/**
 * Starts a Pomodoro with the first round of work, or resumes the one that is paused.
 * @returns {ReturnType<typeof timers.startPomodoro>} Its timer
 */
function startPomodoro() {
    return timers.startPomodoro()
}

/**
 * Ends the phase of the Pomodoro without a notification, and begins the next one at once.
 * @returns {ReturnType<typeof timers.skipPomodoro>} Its timer, or null when there is no Pomodoro
 */
function skipPomodoro() {
    return timers.skipPomodoro()
}
