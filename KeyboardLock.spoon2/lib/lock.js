// Locks and unlocks. Every way out ends in `unlock()`, and the keys are taken last, so that nothing
// that can fail comes after it.

"use strict"

const { createFilter } = require("./filter.js")
const { frameOn, draw } = require("./drawing.js")
const { takeKeys, heldModifiers, isSecureInput } = require("./host/keys.js")
const { showMessage } = require("./host/message.js")
const { after, every } = require("./host/timers.js")
const { onAway } = require("./host/away.js")

const LONGEST = 120
const SECURE_INPUT = "an app has Secure Input on, such as for a password, and its keys cannot be blocked"

/** What the running lock has taken, as functions that give it back. @type {(() => void)[] | null} */
let taken = null

/** @param {string} reason */
function tell(reason) {
    console.error(`[KeyboardLock] ${reason}`)
    hs.ui.alert(reason).show()
}

/**
 * @param {number} seconds
 * @returns {boolean} Whether the keyboard is locked now
 */
function lock(seconds) {
    if (taken) return true
    try {
        if (!(typeof seconds === "number" && seconds > 0)) throw new Error("the time must be a number of seconds above 0")
        if (isSecureInput()) throw new Error(SECURE_INPUT)
        begin(Math.min(seconds, LONGEST))
        return true
    } catch (error) {
        unlock()
        tell(`Keyboard not locked: ${error.message}`)
        return false
    }
}

/** @param {number} seconds */
function begin(seconds) {
    const mine = taken = []
    const start = Date.now()
    // A clock that was set back ends the lock too.
    const left = () => Date.now() < start ? 0 : seconds - (Date.now() - start) / 1000

    const message = showMessage(frameOn, unlock)
    mine.push(message.remove)
    message.draw(draw(seconds))
    if (!message.isShown()) throw new Error("the message cannot be shown")

    mine.push(after(seconds, unlock))
    mine.push(every(1, () => orUnlock(() => {
        if (left() <= 0) return unlock()
        if (isSecureInput()) throw new Error(SECURE_INPUT)
        if (!message.isShown()) throw new Error("the message is gone")
        message.draw(draw(left()))
    })))
    mine.push(onAway(unlock))

    const passes = createFilter(heldModifiers())
    mine.push(takeKeys((event) => {
        // A tap that could not be removed, or a timer that never came, blocks nothing.
        if (taken !== mine) return true
        if (left() <= 0) { unlock(); return true }
        return orUnlock(() => passes(event)) ?? true
    }))
}

/**
 * Runs a part of the lock. A mistake in it unlocks.
 * @template T
 * @param {() => T} run
 * @returns {T | undefined}
 */
function orUnlock(run) {
    try {
        return run()
    } catch (error) {
        unlock()
        tell(`Keyboard unlocked: ${error.message}`)
        return undefined
    }
}

/** Gives everything back, the keys first. What fails does not stop the rest. */
function unlock() {
    const giveBack = taken ?? []
    taken = null
    for (const release of giveBack.reverse()) {
        try {
            release()
        } catch (error) {
            console.error(`[KeyboardLock] ${error.message}`)
        }
    }
}

module.exports = { lock, unlock }
