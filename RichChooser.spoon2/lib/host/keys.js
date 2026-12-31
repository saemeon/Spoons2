// The keys that the search field does not know: page up and down, tab for the completion,
// escape for the menu, the arrow keys at the ends of the list, and those of buttons and actions.

"use strict"

/**
 * Takes the keys until `release()`.
 * @param {{ onPage: (direction: -1 | 1) => void, onTab: () => void, onEscape: () => void, onWrap: (direction: -1 | 1) => void }} events
 */
function takeKeys({ onPage, onTab, onEscape, onWrap }) {
    // hs.hotkey does not see the page keys and the arrow keys. Without the Accessibility permission there is no such
    // hotkey, and the native field moves by one row.
    const pages = [
        hs.eventtap.bindHotkey([], "pageup", () => onPage(-1), null),
        hs.eventtap.bindHotkey([], "pagedown", () => onPage(1), null),
    ]
    const tab = hs.hotkey.bind([], "tab", onTab, null)
    /** @type {HSHotkey | null} */
    let escape = null
    /** @type {Record<string, HSEventTapHotkey | null>} */
    const ends = { up: null, down: null }
    const setEnd = (name, on, direction) => {
        if (on === Boolean(ends[name])) return
        if (ends[name]) hs.eventtap.removeHotkey(ends[name])
        ends[name] = on ? hs.eventtap.bindHotkey([], name, () => onWrap(direction), null) : null
    }
    tab?.disable()
    return {
        /** Tab is only ours while there is a completion to take. */
        setTab(on) {
            if (on) tab?.enable()
            else tab?.disable()
        },
        /** Escape is only ours while the menu is open. Otherwise it closes the native field. */
        setEscape(on) {
            escape?.destroy()
            escape = on ? hs.hotkey.bind([], "escape", onEscape, null) : null
        },
        /** The arrow keys are only ours at the ends of the list, where the native field does nothing. */
        setEnds(first, last) {
            setEnd("up", first, -1)
            setEnd("down", last, 1)
        },
        release() {
            escape?.destroy()
            setEnd("up", false, -1)
            setEnd("down", false, 1)
            for (const key of pages) if (key) hs.eventtap.removeHotkey(key)
            tab?.destroy()
        },
    }
}

/**
 * Takes the keys of buttons and actions, which change with the highlighted row. A key that stays is not
 * given back in between.
 * @param {(id: any) => void} onPress
 */
function takeShortcuts(onPress) {
    /** @type {Map<string, { id: any, hotkey: HSHotkey | null }>} */
    const taken = new Map()
    const giveBack = (name) => {
        taken.get(name)?.hotkey?.destroy()
        taken.delete(name)
    }
    return {
        /**
         * @param {{ id: any, mods: string[], key: string }[]} shortcuts
         * @returns {number[]} The places of those that somebody else has
         */
        set(shortcuts) {
            const names = shortcuts.map(({ mods, key }) => [...mods, key].join("+"))
            for (const name of [...taken.keys()]) if (!names.includes(name)) giveBack(name)
            shortcuts.forEach(({ id, mods, key }, index) => {
                const name = names[index]
                const known = taken.get(name)
                if (known) known.id = id
                else taken.set(name, { id, hotkey: hs.hotkey.bind(mods, key, () => { if (taken.has(name)) onPress(taken.get(name)?.id) }, null) })
            })
            return [...names.keys()].filter((index) => !taken.get(names[index])?.hotkey)
        },
        release() { for (const name of [...taken.keys()]) giveBack(name) },
    }
}

const MODIFIERS = ["ctrl", "alt", "shift", "cmd"]

/** The modifiers that are held down. */
const heldModifiers = () => hs.eventtap.currentModifiers().filter((name) => MODIFIERS.includes(name))

module.exports = { takeKeys, takeShortcuts, heldModifiers }
