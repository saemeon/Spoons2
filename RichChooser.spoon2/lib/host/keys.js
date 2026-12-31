// The keys that the search field does not know: page up and down, and tab for the completion.

"use strict"

/**
 * Takes the keys until `release()`.
 * @param {{ onPage: (direction: -1 | 1) => void, onTab: () => void }} events
 */
function takeKeys({ onPage, onTab }) {
    // hs.hotkey does not see the page keys. Without the Accessibility permission there is no such
    // hotkey, and the native field moves by one row.
    const pages = [
        hs.eventtap.bindHotkey([], "pageup", () => onPage(-1), null),
        hs.eventtap.bindHotkey([], "pagedown", () => onPage(1), null),
    ]
    const tab = hs.hotkey.bind([], "tab", onTab, null)
    tab?.disable()
    return {
        /** Tab is only ours while there is a completion to take. */
        setTab(on) {
            if (on) tab?.enable()
            else tab?.disable()
        },
        release() {
            for (const key of pages) if (key) hs.eventtap.removeHotkey(key)
            tab?.destroy()
        },
    }
}

const MODIFIERS = ["ctrl", "alt", "shift", "cmd"]

/** The modifiers that are held down. */
const heldModifiers = () => hs.eventtap.currentModifiers().filter((name) => MODIFIERS.includes(name))

module.exports = { takeKeys, heldModifiers }
