// Runs code that is not ours (callbacks, a display), so that a mistake in it stays where it is.

"use strict"

/**
 * Makes a guard. It reports each mistake once, since a display is drawn for each new text.
 * @param {(message: string) => void} [write]
 */
function createGuard(write = (message) => console.error(message)) {
    const seen = new Set()

    /**
     * Tells about a mistake.
     * @param {string} part What it belongs to, such as `onText`
     * @param {unknown} error
     */
    function report(part, error) {
        const reason = error instanceof Error ? error.message : String(error)
        const message = `[VoiceInput] ${part}: ${reason}`
        if (seen.has(message)) return
        seen.add(message)
        write(message)
    }

    /**
     * Runs a function, and gives nothing when it throws.
     * @param {string} part
     * @param {() => any} run
     */
    return function guard(part, run) {
        try {
            return run()
        } catch (error) {
            report(part, error)
            return undefined
        }
    }
}

module.exports = { createGuard }
