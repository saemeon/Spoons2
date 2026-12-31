// The running and paused timers, a Pomodoro among them. It keeps the time at which each one ends, so
// a sleep of the Mac or a reload changes nothing. It reaches the world only through what it is given.

"use strict"

const { PHASES, FIRST, following } = require("./pomodoro.js")

const POMODORO = "pomodoro"
// A timer that ended longer ago than this, in milliseconds, ended while the Mac slept or
// Hammerspoon was off.
const LATE = 60_000

/**
 * @typedef {{ id: string, name: string, length: number, end?: number, left?: number, phase?: string, round?: number }} Kept
 *   A running timer has `end`, a paused one `left`. All are in milliseconds.
 * @typedef {{ id: string, name: string, length: number, left: number, isPaused: boolean, end: number | null, phase: string | null, round: number | null }} Timer
 *   What the outside gets: `length` and `left` in seconds, `end` in milliseconds since 1970.
 */

/**
 * @param {object} world
 * @param {() => number} world.now In milliseconds
 * @param {(seconds: number, run: () => void) => { stop: () => void }} world.after
 * @param {() => any} world.load What `save` was given last, in this or an earlier run
 * @param {(timers: Kept[]) => void} world.save
 * @param {() => Record<string, any>} world.settings
 * @param {(ended: Timer, next: Timer | null, isLate: boolean) => void} world.onEnd
 * @param {() => void} world.onTick The time left is another one
 * @param {() => void} world.onChange A timer came, went, was paused or resumed
 */
function createTimers(world) {
    const { now } = world
    /** @type {Kept[] | null} null until it is started */
    let all = null
    let lastId = 0
    /** @type {{ stop: () => void } | null} */
    let waiting = null

    const isPaused = (timer) => timer.end === undefined
    const leftOf = (timer) => isPaused(timer) ? timer.left : Math.max(0, timer.end - now())
    const find = (id) => all.find((timer) => timer.id === id)

    /** @returns {Timer} */
    const view = (timer) => ({
        id: timer.id, name: timer.name, length: timer.length / 1000, left: Math.ceil(leftOf(timer) / 1000),
        isPaused: isPaused(timer), end: timer.end ?? null, phase: timer.phase ?? null, round: timer.round ?? null,
    })

    // Each timer goes to a new second at its own moment; the next of these is waited for. It never
    // waits longer than a second, since a wait stands still while the Mac sleeps.
    function wait() {
        waiting?.stop()
        const running = all.filter((timer) => !isPaused(timer))
        waiting = running.length ? world.after(Math.min(...running.map((timer) => (leftOf(timer) - 1) % 1000 + 1)) / 1000, tick) : null
    }

    function changed() {
        world.save(all)
        wait()
        world.onChange()
    }

    /** The timer of a phase, in place of the one before. */
    function enter({ phase, round }, waits) {
        const length = Number(world.settings()[phase]) * 60_000
        if (!(length > 0)) throw new Error(`Timers: "${phase}" must be a number of minutes above 0`)
        const timer = { id: POMODORO, name: PHASES[phase], length, phase, round, ...(waits ? { left: length } : { end: now() + length }) }
        all = [...all.filter(({ id }) => id !== POMODORO), timer]
        return timer
    }

    // A break begins by itself. Work waits for the person, and so does all that follows a late end.
    function endOf(timer) {
        all = all.filter((each) => each !== timer)
        const isLate = now() - timer.end > LATE
        let next = null
        if (timer.phase) {
            const step = following(timer, world.settings().rounds)
            try {
                next = enter(step, isLate || step.phase === "work")
            } catch (error) {
                console.error(error.message)
            }
        }
        return () => world.onEnd({ ...view(timer), left: 0 }, next && view(next), isLate)
    }

    function tick() {
        const due = all.filter((timer) => timer.end <= now()).sort((a, b) => a.end - b.end)
        if (!due.length) {
            wait()
            world.onTick()
            return
        }
        const reports = due.map(endOf)
        // Saved first: what is told may start or stop a timer.
        changed()
        for (const report of reports) report()
    }

    function start() {
        if (all) return
        const kept = world.load()
        all = Array.isArray(kept) ? kept.filter((timer) => Number.isFinite(timer?.end ?? timer?.left)) : []
        lastId = Math.max(0, ...all.map(({ id }) => Number(id) || 0))
        tick()
    }

    /** Runs with the timers there, and gives back a timer as the outside sees it. */
    const act = (work) => (...given) => {
        start()
        const timer = work(...given)
        if (!timer) return null
        changed()
        return view(timer)
    }

    function resume(timer) {
        if (!timer || !isPaused(timer)) return null
        timer.end = now() + timer.left
        delete timer.left
        return timer
    }

    return {
        start,
        stop() {
            waiting?.stop()
            waiting = null
            all = null
        },
        /** Running ones first, the one that ends next at the top. */
        list() {
            start()
            return all.toSorted((a, b) => Number(isPaused(a)) - Number(isPaused(b)) || leftOf(a) - leftOf(b)).map(view)
        },
        add: act((seconds, name) => {
            const timer = { id: String(++lastId), name, length: seconds * 1000, end: now() + seconds * 1000 }
            all = [...all, timer]
            return timer
        }),
        pause: act((id) => {
            const timer = find(id)
            if (!timer || isPaused(timer)) return null
            timer.left = leftOf(timer)
            delete timer.end
            return timer
        }),
        resume: act((id) => resume(find(id))),
        remove: act((id) => {
            const timer = find(id)
            all = all.filter((each) => each !== timer)
            return timer
        }),
        startPomodoro: act(() => {
            const timer = find(POMODORO)
            return timer ? resume(timer) ?? timer : enter(FIRST, false)
        }),
        skipPomodoro: act(() => {
            const timer = find(POMODORO)
            return timer ? enter(following(/** @type {any} */ (timer), world.settings().rounds), false) : null
        }),
    }
}

module.exports = { createTimers, POMODORO }
