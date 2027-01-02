/**
 * ## Before you start
 *
 * - Load it in your `init.js`, started, so that a timer goes on after a reload:
 *
 *     ```js
 *     hs.spoons.use("Timers", { start: true })
 *     ```
 *
 * - Allow Notifications to see that a timer is over. Without it a timer only plays its sound.
 *
 * ## How to use it
 *
 * `timer ` and a time and a name, such as `timer 4 min tea`, starts a timer. `timer ` alone lists those that run. The Pomodoro rounds are commands.
 */

// The timers in the launcher Command Layer: a list with the prefix `timer `, in which a typed length
// starts one. It only asks the Spoon and tells it; the launcher calls it.

"use strict"

const { readLength, describeLength, timeOfDay } = require("./length.js")
const { describe } = require("./words.js")

const HINT = "10 min tea"

/**
 * @param {any} cl What the launcher gives a plugin
 * @param {any} spoon
 * @param {{ now: () => number, watch: (changed: () => void) => () => void }} inside
 * @returns {any} The plugin
 */
function commandLayer(cl, spoon, { now, watch }) {
    const forget = watch(() => cl.invalidate("timers.running"))
    let isWaiting = false

    // Only rows that are shown are asked for again, so nothing runs behind a closed launcher.
    function drawAgainLater() {
        if (isWaiting || !cl.isOpen()) return
        isWaiting = true
        cl.host.after(1, () => {
            isWaiting = false
            if (cl.isOpen()) cl.invalidate("timers.running")
        })
    }

    function running() {
        const timers = spoon.timers()
        if (timers.some(({ isPaused }) => !isPaused)) drawAgainLater()
        const rows = timers.map((timer) => ({
            kind: "timer", id: timer.id, label: timer.name, description: describe(timer), isPaused: timer.isPaused, isPomodoro: timer.phase !== null,
            icon: { symbol: timer.isPaused ? "pause.circle" : "timer" }, command: "timers.toggle", args: { id: timer.id },
        }))
        if (timers.some(({ phase }) => phase)) return rows
        return [...rows, { key: "timers:pomodoro", label: "Start Pomodoro", description: `${spoon.work} min of work, then a break`, icon: { symbol: "brain.head.profile" }, command: "timers.pomodoro" }]
    }

    function typed(query) {
        const read = readLength(query, now())
        if (!read) return []
        return [{
            key: "timers:start", label: `Start ${read.name}`, description: `${describeLength(read.seconds)} · until ${timeOfDay(now() + read.seconds * 1000)}`,
            icon: { symbol: "play.circle" }, first: true, command: "timers.start", args: { text: query },
        }]
    }

    // An action of a timer goes back to the list it was opened from.
    const action = (id, title, symbol, when, run) => ({
        id: `timers.${id}`, title, category: "Timers", icon: { symbol }, palette: false, after: "back",
        args: { timer: { kind: "timer", when: `viewItem == 'timer'${when}`, placeholder: "Which timer", empty: "No timer" } }, run: ({ timer }) => { run(timer.id ?? timer) },
    })

    return {
        name: "timers", displayName: "Timers",
        description: `Starts countdown timers with a length and a name, such as "${HINT}", and Pomodoro rounds. Lists the running ones with the time left. Pick one to pause or resume it. At the end, macOS shows a notification and plays a sound.`,
        // The Spoon's own actions are in the palette already.
        commands: [
            {
                id: "timers.start", title: "Start Timer", category: "Timers", icon: { symbol: "timer" }, palette: false,
                args: { text: { text: true, placeholder: HINT, validate: (text) => readLength(text, now()) ? undefined : `Begin with a length, such as ${HINT}` } },
                run: ({ text }) => { spoon.startTimer(text) },
            },
            { id: "timers.pomodoro", title: "Start Pomodoro", category: "Timers", icon: { symbol: "brain.head.profile" }, palette: false, after: "stay", run: () => { spoon.startPomodoro() } },
            // What a pick in the list does. It takes no timer as a row, so it is not among the actions.
            { id: "timers.toggle", palette: false, after: "stay", run: ({ id }) => { spoon.pauseTimer(id) ?? spoon.resumeTimer(id) } },
            action("pause", "Pause", "pause", " && !isPaused", (id) => spoon.pauseTimer(id)),
            action("resume", "Resume", "play", " && isPaused", (id) => spoon.resumeTimer(id)),
            action("skip", "Skip", "forward.end", " && isPomodoro", () => spoon.skipPomodoro()),
            action("stop", "Stop", "stop", "", (id) => spoon.stopTimer(id)),
        ],
        sources: {
            "timers.running": { mode: "list", kinds: ["timer"], pickers: ["timers"], rows: running },
            "timers.typed": { mode: "search", pickers: ["timers"], rows: typed },
        },
        pickers: [{
            name: "timers", title: "Timers", prefix: "timer ", placeholder: `A length and a name, such as ${HINT}`, order: "given",
            description: "The running timers with the time left. Type a length and a name to start one.", empty: `Begin with a length, such as ${HINT}`,
        }],
        dispose: forget,
    }
}

module.exports = { commandLayer }
