// A copy. Change drawing/report.js and run `npm run drawing`.
// Runs code that is not ours (callbacks, layers), so that a mistake in it stays where it is.

"use strict"

/**
 * Makes a guard. It reports each mistake once until `reset()`, since a layer runs on every draw.
 * @param {string} spoon The name that stands before each message
 * @param {(message: string) => void} [write]
 */
function createGuard(spoon, write = (message) => console.error(message)) {
    const seen = new Set()

    /**
     * Tells about a mistake.
     * @param {string} part What it belongs to, such as `rows` or `layer "icons"`
     * @param {unknown} error
     */
    function report(part, error) {
        const reason = error instanceof Error ? error.message : String(error)
        const message = `[${spoon}] ${part}: ${reason}`
        if (seen.has(message)) return
        seen.add(message)
        write(message)
    }

    /**
     * Runs a function, and gives `fallback` when it throws.
     * @param {string} part
     * @param {() => any} run
     * @param {any} [fallback]
     */
    function guard(part, run, fallback) {
        try {
            return run()
        } catch (error) {
            report(part, error)
            return fallback
        }
    }

    return { guard, report, reset: () => seen.clear() }
}

module.exports = { createGuard }
