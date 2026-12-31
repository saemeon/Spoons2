// Clicks anywhere on the screen. A canvas only reports its own. Needs the Accessibility permission.

"use strict"

/**
 * Watches until `release()`. The click still reaches what it was meant for.
 * @param {(x: number, y: number) => void} onClick Gets the point on the screen
 */
function watchClicks(onClick) {
    const { leftMouseDown } = hs.eventtap.eventTypes
    const tap = hs.eventtap.addWatcher([leftMouseDown], (event) => {
        onClick(event.location.x, event.location.y)
        return true
    }, true)
    tap?.start()
    return { release() { if (tap) hs.eventtap.removeWatcher(tap) } }
}

module.exports = { watchClicks }
