// Plays an act on a canvas of its own. This is the only file of the effects that touches `hs`.

"use strict"

/**
 * What the player plays. It asks `next` with the seconds since the start, and gets the changes
 * that begin now, and when to ask again, or null when it is over.
 *
 * So there is one timer for each act. A timer for each change held Hammerspoon up for half a
 * second when there were 2,500.
 * @typedef {{ seconds: number, curve: import("./timeline.js").Curve, attributes: Map<number, Record<string, any>> }} Move
 * @typedef {{ elements: Record<string, any>[], next: (now: number) => { changes: Move[], again: number | null } }} Act
 */

/**
 * Plays an act once, and removes its canvas afterwards.
 * @param {Act} act
 * @param {{ x: number, y: number, w: number, h: number }} frame Where on the screens
 * @param {() => void} onEnd Called when it is over or was stopped, but not if this function throws
 * @returns {() => void} Stops it at once
 */
function play(act, frame, onEnd) {
    const canvas = hs.canvas.create(frame)
    const begin = hs.timer.secondsSinceEpoch()
    /** @type {HSTimer | null} */
    let timer = null

    function clean() {
        timer?.stop()
        canvas.destroy()
    }
    function end() {
        clean()
        onEnd()
    }
    function tick() {
        const { changes, again } = act.next(hs.timer.secondsSinceEpoch() - begin)
        if (again === null) return end()
        for (const change of changes) animate(canvas, change)
        const wait = again - (hs.timer.secondsSinceEpoch() - begin)
        timer = hs.timer.doAfter(Math.max(0.001, wait), tick)
    }

    try {
        canvas.level("screenSaver").clickActivating(false).ignoreMouseEvents(true)
        canvas.appendElements(/** @type {HSCanvasElement[]} */ (act.elements))
        canvas.show()
        tick()
    } catch (error) {
        clean()
        throw error
    }
    return end
}

/**
 * @param {HSCanvas} canvas
 * @param {Move} change
 */
function animate(canvas, { seconds, curve, attributes }) {
    hs.canvas.animate({ duration: seconds, curve }, () => {
        for (const [index, values] of attributes) {
            for (const [key, value] of Object.entries(values)) canvas.setElementAttribute(index, key, value)
        }
    })
}

module.exports = { play }
