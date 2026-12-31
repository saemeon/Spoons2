// The keyboard: takes its events with an event tap, and tells its state.

"use strict"

const TYPES = ["keyDown", "keyUp", "flagsChanged", "systemDefined"]

/**
 * Asks `passes` for each event of the keyboard. Throws when macOS does not allow it.
 * @param {(event: any) => boolean} passes
 * @returns {() => void} Gives the keyboard back
 */
function takeKeys(passes) {
    const { eventTypes, emit, consume } = hs.eventtap
    const tap = hs.eventtap.addWatcher(TYPES.map((name) => eventTypes[name]), (event) => passes(event) ? emit : consume)
    if (!tap?.start().isEnabled()) {
        if (tap) hs.eventtap.removeWatcher(tap)
        throw new Error("Hammerspoon needs the Accessibility permission")
    }
    return () => hs.eventtap.removeWatcher(tap)
}

const heldModifiers = () => hs.eventtap.currentModifiers()
const isSecureInput = () => hs.eventtap.isSecureInputEnabled()

module.exports = { takeKeys, heldModifiers, isSecureInput }
