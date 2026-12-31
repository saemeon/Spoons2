// The keys of an open panel, as hotkeys: so they reach neither the app in front nor need a window
// with the keyboard.

"use strict"

/**
 * Takes the keys until `release()`. A key that is a hotkey already stays with its owner.
 * @param {string} letters The letters and digits to take
 * @param {{
 *   onLetter: (letter: string, held: boolean) => void, onMove: (direction: "left" | "right" | "up" | "down") => void,
 *   onReturn: () => void, onBack: () => void, onEscape: () => void,
 * }} events `held` is true when the key is held down and repeats
 */
function takeKeys(letters, { onLetter, onMove, onReturn, onBack, onEscape }) {
    /** @type {HSHotkey[]} */
    const taken = []
    const take = (name, pressed, repeated = null) => {
        const key = hs.hotkey.create([], name, pressed, null, repeated)
        if (key?.enable()) taken.push(key)
        else key?.destroy()
    }
    for (const letter of letters) take(letter, () => onLetter(letter, false), () => onLetter(letter, true))
    for (const direction of /** @type {const} */ (["left", "right", "up", "down"])) {
        take(direction, () => onMove(direction), () => onMove(direction))
    }
    take("return", onReturn)
    // The backspace key
    take("delete", onBack)
    take("escape", onEscape)
    return {
        release() { for (const key of taken.splice(0)) key.destroy() },
    }
}

module.exports = { takeKeys }
