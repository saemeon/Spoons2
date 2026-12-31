// An effect is a list of parts, and each part has its own steps. A canvas animates many elements
// together, so the steps that start together and take equally long are gathered into one change.

"use strict"

/**
 * @typedef {"linear" | "easeIn" | "easeOut" | "easeInOut"} Curve
 *
 * From `at`, for `seconds`, the element goes over to the attributes in `to`. The curve is
 * "easeInOut" if there is none.
 * @typedef {{ at: number, seconds: number, curve?: Curve, to: Record<string, any> }} Step
 *
 * One thing that is drawn: an element of an `hs.canvas` as it is at first, and what happens to it.
 * @typedef {{ element: Record<string, any>, steps: Step[] }} Part
 *
 * `attributes` has the new attributes of each element that changes, by its index.
 * @typedef {{ at: number, seconds: number, curve: Curve, attributes: Map<number, Record<string, any>> }} Change
 */

/**
 * The changes of an effect, in the order in which they start.
 * @param {Part[]} parts
 * @returns {Change[]}
 */
function changes(parts) {
    /** @type {Map<string, Change>} */
    const found = new Map()
    parts.forEach(({ steps }, index) => {
        for (const { at, seconds, curve = "easeInOut", to } of steps) {
            const key = `${at} ${seconds} ${curve}`
            if (!found.has(key)) found.set(key, { at, seconds, curve, attributes: new Map() })
            const { attributes } = found.get(key)
            attributes.set(index, { ...attributes.get(index), ...to })
        }
    })
    return [...found.values()].sort((a, b) => a.at - b.at)
}

/**
 * When the last step is over, in seconds.
 * @param {Part[]} parts
 */
function duration(parts) {
    return Math.max(0, ...parts.flatMap(({ steps }) => steps.map(({ at, seconds }) => at + seconds)))
}

// Seconds that the canvas stays after the last step, as a timer and an animation do not end at
// exactly the same time.
const REST = 0.1

/**
 * An act that plays the parts of an effect.
 * @param {Part[]} parts
 * @returns {import("./player.js").Act}
 */
function act(parts) {
    const waiting = changes(parts)
    const end = duration(parts) + REST
    return {
        elements: parts.map(({ element }) => element),
        next(now) {
            const due = []
            while (waiting.length && waiting[0].at <= now) due.push(waiting.shift())
            if (waiting.length) return { changes: due, again: waiting[0].at }
            return { changes: due, again: now < end ? end : null }
        },
    }
}

module.exports = { changes, duration, act }
