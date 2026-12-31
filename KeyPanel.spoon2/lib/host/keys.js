// The keys of an open panel, as hotkeys: so they do not reach the app in front, and no window
// needs the keyboard.

"use strict"

/**
 * Takes the keys until `release()`. A key that is a hotkey already stays with its owner.
 * @param {string[]} names
 * @param {{ onDown: (name: string) => void, onHeld: (name: string) => void, onUp: (name: string) => void }} events
 *   `onHeld` is called again and again while the key is held down
 */
function takeKeys(names, { onDown, onHeld, onUp }) {
    /** @type {HSHotkey[]} */
    const taken = []
    for (const name of names) {
        const key = hs.hotkey.create([], name, () => onDown(name), () => onUp(name), () => onHeld(name))
        if (key?.enable()) taken.push(key)
        else key?.destroy()
    }
    return {
        release() { for (const key of taken.splice(0)) key.destroy() },
    }
}

module.exports = { takeKeys }
