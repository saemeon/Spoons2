// The mouse wheel and scrolling on a trackpad. A canvas does not report them, so they are watched
// for the whole screen while the chooser is open. Needs the Accessibility permission.

"use strict"

/**
 * Watches until `release()`. An event counts lines, and macOS takes a line for about 10 points.
 * @param {(points: number, x: number, y: number) => void} onWheel How far down to scroll, and where the mouse is on the screen
 * @param {number} [line] The points of a line
 */
function watchWheel(onWheel, line = 10) {
    const tap = hs.eventtap.addWatcher([hs.eventtap.eventTypes.scrollWheel], (event) => {
        const { x, y } = event.location
        if (event.scrollingDeltaY) onWheel(-event.scrollingDeltaY * line, x, y)
        return true
    }, true)
    tap?.start()
    return { release() { if (tap) hs.eventtap.removeWatcher(tap) } }
}

module.exports = { watchWheel }
