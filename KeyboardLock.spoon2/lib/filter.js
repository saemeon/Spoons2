// Decides which events of the keyboard pass while it is locked: only the end of what began before.
// Without it, an app would think that the keys of the shortcut that locked are still held.

"use strict"

/**
 * @param {string[]} modifiers Those that are held when the lock begins
 * @returns {(event: any) => boolean} Whether an event passes
 */
function createFilter(modifiers) {
    // Caps Lock is a state, not a key that is held.
    let held = modifiers.filter((name) => name !== "capslock")
    const blocked = new Set()

    /** Passes when a modifier from before is let go, without those pressed since. */
    function modifierPasses(event) {
        const still = held.filter((name) => event.flags.includes(name))
        if (still.length === held.length) return false
        held = still
        event.flags = still
        return true
    }

    /** A media key. Other events of this type come from the mouse, for example. */
    function systemKeyPasses(key) {
        if (!key) return true
        if (!key.isDown) return !blocked.delete(key.keyCode)
        if (!key.isRepeat) blocked.add(key.keyCode)
        return false
    }

    return function passes(event) {
        if (event.name === "flagsChanged") return modifierPasses(event)
        if (event.name === "systemDefined") return systemKeyPasses(event.systemKey)
        // A repeat of a key held from before cannot be told from a new press, so every release passes.
        return event.name !== "keyDown"
    }
}

module.exports = { createFilter }
