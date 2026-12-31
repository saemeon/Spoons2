// Plays the parts of an effect on a canvas of its own. This is the only file of the effects that
// touches `hs`.

"use strict"

const timeline = require("./timeline.js")

// Seconds that the canvas stays after the last step, as a timer and an animation do not end at
// exactly the same time.
const REST = 0.1

/**
 * Plays an effect once, and removes its canvas afterwards.
 * @param {import("./timeline.js").Part[]} parts
 * @param {{ x: number, y: number, w: number, h: number }} frame Where on the screens
 * @param {() => void} onEnd Called when it is over or was stopped, but not if this function throws
 * @returns {() => void} Stops it at once
 */
function play(parts, frame, onEnd) {
    const canvas = hs.canvas.create(frame)
    /** @type {HSTimer[]} */
    const timers = []

    function clean() {
        for (const timer of timers) timer.stop()
        canvas.destroy()
    }
    function end() {
        clean()
        onEnd()
    }

    try {
        canvas.level("screenSaver").clickActivating(false).ignoreMouseEvents(true)
        canvas.appendElements(/** @type {HSCanvasElement[]} */ (parts.map(({ element }) => element)))
        canvas.show()
        for (const change of timeline.changes(parts)) {
            if (change.at > 0) timers.push(hs.timer.doAfter(change.at, () => animate(canvas, change)))
            else animate(canvas, change)
        }
        timers.push(hs.timer.doAfter(timeline.duration(parts) + REST, end))
    } catch (error) {
        clean()
        throw error
    }
    return end
}

/**
 * @param {HSCanvas} canvas
 * @param {import("./timeline.js").Change} change
 */
function animate(canvas, { seconds, curve, attributes }) {
    hs.canvas.animate({ duration: seconds, curve }, () => {
        for (const [index, values] of attributes) {
            for (const [key, value] of Object.entries(values)) canvas.setElementAttribute(index, key, value)
        }
    })
}

module.exports = { play }
