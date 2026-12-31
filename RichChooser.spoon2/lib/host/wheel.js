// The mouse wheel and scrolling on a trackpad. A canvas does not report them, so they are watched
// for the whole screen while the chooser is open. Needs the Accessibility permission.

"use strict"

// An event counts lines, and macOS takes a line for about 10 points.
const LINE = 10

/**
 * Watches until `release()`.
 * @param {(points: number, x: number, y: number) => void} onWheel How far down to scroll, and where the mouse is on the screen
 */
function watchWheel(onWheel) {
    const tap = hs.eventtap.addWatcher([hs.eventtap.eventTypes.scrollWheel], (event) => {
        const { x, y } = event.location
        if (event.scrollingDeltaY) onWheel(-event.scrollingDeltaY * LINE, x, y)
        return true
    }, true)
    tap?.start()
    return { release() { if (tap) hs.eventtap.removeWatcher(tap) } }
}

module.exports = { watchWheel }
