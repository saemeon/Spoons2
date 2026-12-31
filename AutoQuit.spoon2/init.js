/**
 * Quits apps that you have not used for a while. You name the apps, each with its minutes; no other
 * app is ever quit. An app is used while it is the app in front, and its minutes count from when it
 * leaves the front. Time in which the Mac sleeps does not count.
 *
 * It asks an app to quit, as cmd+q does, and never forces it. So an app with unsaved work shows its
 * own question and stays open until you answer. It is then not asked again until you have used it.
 * It needs no permission.
 *
 * ### What it leaves alone
 *
 * - The app in front, Finder and Hammerspoon.
 * - An app that keeps the Mac awake, as many do while they play or record. Its minutes start again
 *   when they are over and it still does so. An app that always keeps the Mac awake is never quit.
 *
 * ### What it does not know
 *
 * - Whether an app plays sound, when macOS or a helper of the app keeps the Mac awake for it.
 * - Whether an app is at work behind the others, such as with a download, an upload or a timer.
 * - Whether you read a window of an app that is not in front, such as on a second screen.
 *
 * Do not name an app that you use in one of these ways. An app that quits without a question on
 * cmd+q does so here too.
 *
 * ### The name of an app
 *
 * An app is named by its bundle identifier, with capital letters as they are. To get it, run
 * `osascript -e 'id of app "Preview"'` in Terminal.
 *
 * @example
 * hs.spoons.use("AutoQuit", {
 *     config: { apps: { "com.apple.Preview": 30, "com.apple.Dictionary": 10 } },
 *     start: true,
 * })
 *
 * // or, with a key that pauses it and starts it again:
 * hs.spoons.use("AutoQuit", {
 *     config: { apps: { "com.apple.Preview": 30 } },
 *     hotkeys: { toggle: [["cmd", "alt", "ctrl"], "q"] },
 *     start: true,
 * })
 */

const NANOSECONDS = 1e9

/** The apps that are open and not in front, by process: which app, and when it left the front. @type {Map<number, { id: string, since: number }>} */
const unused = new Map()

/** The names of the apps that were asked to quit and not used since, by process. @type {Map<number, string>} */
const asked = new Map()

/** Waits for the next app whose minutes are over, or for the end of a pause. @type {HSTimer | null} */
let timer = null
let watching = false

const spoon = module.exports = {
    /**
     * The apps to quit, each with the minutes after which it is quit: `{ "com.apple.Preview": 30 }`.
     * With none, nothing is quit. Call `start()` again after a change.
     * @type {Record<string, number>}
     */
    apps: {},

    /**
     * Whether a short message says which app was quit.
     * @type {boolean}
     */
    showMessage: true,

    // `icon`, an SF Symbol, and `keywords`, other words that find the action, are for a launcher.
    bindings: {
        /** Pauses it, or starts it again, and says which. */
        toggle: {
            pressed: toggle, message: "Pause or Resume",
            icon: { symbol: "playpause" }, keywords: ["quit apps", "unused", "idle", "stop", "start"],
        },
        /** Pauses it for an hour, and says so. */
        pauseHour: {
            pressed: pauseHour, message: "Pause for an Hour",
            icon: { symbol: "pause.circle" }, keywords: ["quit apps", "unused", "idle", "keep open"],
        },
    },

    start, stop, pause, isRunning, shutdown,
}

/**
 * Starts to count, for the apps that are open too. When it runs already or was paused, all minutes
 * start again. It throws an error for an app that it never quits, and for minutes that are not a
 * number above 0.
 * @returns {typeof spoon} The Spoon, so calls can be chained
 */
function start() {
    for (const [id, minutes] of Object.entries(spoon.apps)) {
        if (isProtected(id)) throw new Error(`AutoQuit: "${id}" is never quit`)
        if (!isMinutes(minutes)) throw new Error(`AutoQuit: "${id}" needs a number of minutes above 0`)
        if (!hs.application.pathForBundleID(id)) console.warn(`AutoQuit: there is no app "${id}" on this Mac`)
    }
    stop()
    watching = true
    hs.application.on("didActivate", onFront)
    hs.application.on("didDeactivate", count)
    hs.application.on("didLaunch", onLaunch)
    hs.application.on("didTerminate", onEnd)
    for (const app of hs.application.runningApplications()) {
        if (!asked.has(app.pid)) onLaunch(app)
    }
    return spoon
}

/**
 * Stops counting. Nothing is quit until `start()`.
 * @returns {typeof spoon} The Spoon, so calls can be chained
 */
function stop() {
    timer?.stop()
    timer = null
    unused.clear()
    if (!watching) return spoon
    watching = false
    hs.application.off("didActivate", onFront)
    hs.application.off("didDeactivate", count)
    hs.application.off("didLaunch", onLaunch)
    hs.application.off("didTerminate", onEnd)
    return spoon
}

/**
 * Stops for now. A reload of your config ends the pause.
 * @param {number} [minutes] After how many minutes it starts again by itself. Without it, `start()` ends the pause
 * @returns {typeof spoon} The Spoon, so calls can be chained
 */
function pause(minutes) {
    if (minutes !== undefined && !isMinutes(minutes)) throw new Error("AutoQuit: a pause needs a number of minutes above 0")
    stop()
    if (minutes) timer = hs.timer.doAfter(minutes * 60, start)
    return spoon
}

/**
 * Whether it counts now.
 * @returns {boolean} False when it was not started, is stopped or is paused
 */
function isRunning() {
    return watching
}

/**
 * Stops it. Called by Hammerspoon 2 when your config is reloaded or it quits.
 */
function shutdown() {
    stop()
}

function isMinutes(value) {
    return Number.isFinite(value) && value > 0
}

function isProtected(id) {
    return id === "com.apple.finder" || id === hs.appinfo.bundleIdentifier
}

/** The minutes of an app. One that must not be quit never comes to their end. */
function minutesOf(id) {
    const named = Object.hasOwn(spoon.apps, id) && !isProtected(id) && isMinutes(spoon.apps[id])
    return named ? spoon.apps[id] : Infinity
}

function isInFront(app) {
    return app.isActive || app.pid === hs.application.frontmost()?.pid
}

/** Counts the minutes of an app from now. */
function count(app) {
    if (!app || minutesOf(app.bundleID) === Infinity) return
    unused.set(app.pid, { id: app.bundleID, since: hs.timer.absoluteTime() })
    plan()
}

/** An app that was opened behind the others never leaves the front, so it counts from here. */
function onLaunch(app) {
    if (app && !isInFront(app)) count(app)
}

function onFront(app) {
    if (!app) return
    unused.delete(app.pid)
    asked.delete(app.pid)
}

function onEnd(app) {
    if (!app) return
    unused.delete(app.pid)
    const name = asked.get(app.pid)
    asked.delete(app.pid)
    if (name && spoon.showMessage) hs.ui.alert(`${name} was quit: not used for a while`).show()
}

/** The seconds until the minutes of an app are over. The clock stands still while the Mac sleeps. */
function secondsLeft({ id, since }) {
    return minutesOf(id) * 60 - (hs.timer.absoluteTime() - since) / NANOSECONDS
}

/** Sets the timer to the app whose minutes are over first. */
function plan() {
    timer?.stop()
    const next = Math.min(...[...unused.values()].map(secondsLeft))
    timer = next === Infinity ? null : hs.timer.doAfter(Math.max(next, 1), quitUnused)
}

function quitUnused() {
    // The timer can come early, after the Mac has slept.
    const over = [...unused].filter(([, each]) => secondsLeft(each) <= 0)
    const awake = over.length ? new Set(hs.power.currentAssertions().map(({ pid }) => pid)) : null
    for (const [pid, { id }] of over) {
        unused.delete(pid)
        const app = hs.application.fromPID(pid)
        // macOS can give the number of a process that is gone to another app.
        if (!app || app.bundleID !== id || isInFront(app)) continue
        if (awake.has(pid)) {
            count(app)
            continue
        }
        // Before it is asked, since it can be gone at once.
        asked.set(pid, app.name ?? id)
        if (!app.kill()) asked.delete(pid)
    }
    plan()
}

function toggle() {
    if (isRunning()) pause()
    else start()
    hs.ui.alert(isRunning() ? "AutoQuit is on" : "AutoQuit is paused").show()
}

function pauseHour() {
    pause(60)
    hs.ui.alert("AutoQuit is paused for an hour").show()
}
