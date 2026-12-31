// The texts of the notification and the entries of the menu. Pure: it never touches `hs`.

"use strict"

const { clock, describeLength, timeOfDay } = require("./length.js")

/** What the notification at the end of a timer says. */
function notice(ended, next, isLate, rounds) {
    const over = isLate ? `Ended at ${timeOfDay(ended.end)}` : "Time is up"
    if (!next) return { title: ended.name, body: over }
    const what = next.phase === "work" ? `round ${next.round} of ${rounds}` : describeLength(next.length)
    return { title: `${ended.name} is over`, body: `${isLate ? `${over}. ` : ""}${next.name}, ${what}${next.isPaused ? ", waits for you to resume" : ""}` }
}

/** What a timer does now, as one line. */
const describe = ({ left, isPaused, end }) => isPaused ? `${clock(left)} left · Paused` : `${clock(left)} left · until ${timeOfDay(end)}`

/** The menu of the menu bar item: each timer with what can be done to it, and what can be started. */
function menu(timers, spoon) {
    const entries = timers.map(({ id, name, left, isPaused, phase }) => ({
        title: `${name}  ${clock(left)}${isPaused ? " (paused)" : ""}`,
        menu: [
            isPaused ? { title: "Resume", fn: () => { spoon.resumeTimer(id) } } : { title: "Pause", fn: () => { spoon.pauseTimer(id) } },
            ...(phase ? [{ title: "Skip", fn: () => { spoon.skipPomodoro() } }] : []),
            { title: "Stop", fn: () => { spoon.stopTimer(id) } },
        ],
    }))
    return [
        ...entries, { title: "-" }, { title: "Start Timer…", fn: () => { spoon.askForTimer() } },
        ...(timers.some(({ phase }) => phase) ? [] : [{ title: "Start Pomodoro", fn: () => { spoon.startPomodoro() } }]),
    ]
}

module.exports = { notice, describe, menu }
