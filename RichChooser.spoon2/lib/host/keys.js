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
    let wantsTab = false
    /** @type {HSHotkey | null} */
    let tab = null
    /** @type {HSHotkey | null} */
    let escape = null
    /** @type {Record<string, HSEventTapHotkey | null>} */
    const ends = { up: null, down: null }
    const setEnd = (name, on, direction) => {
        if (on === Boolean(ends[name])) return
        if (ends[name]) hs.eventtap.removeHotkey(ends[name])
        ends[name] = on ? hs.eventtap.bindHotkey([], name, () => onWrap(direction), null) : null
    }
    return {
        /**
         * Tab is only ours while there is a completion to take. When somebody else has it, it is asked for
         * once for each completion, since Hammerspoon reports every refusal.
         */
        setTab(on) {
            if (on === wantsTab) return
            wantsTab = on
            tab?.destroy()
            tab = on ? hs.hotkey.bind([], "tab", onTab, null) : null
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
 * Takes one key of a button. hs.hotkey misses a function key that a program posts, so the event tap takes
 * it, and hs.hotkey only without the Accessibility permission. The event tap repeats a held key.
 * @param {string[]} mods
 * @param {string} key
 * @param {() => void} run
 * @returns {{ release: () => void } | null} Null when somebody else has it
 */
function takeKey(mods, key, run) {
    let held = false
    const press = () => {
        if (held) return
        held = true
        run()
    }
    const tapped = /^f\d+$/.test(key) ? hs.eventtap.bindHotkey(mods, key, press, () => { held = false }) : null
    if (tapped) return { release: () => hs.eventtap.removeHotkey(tapped) }
    const hotkey = hs.hotkey.bind(mods, key, run, null)
    return hotkey && { release: () => hotkey.destroy() }
}

/**
 * Takes the keys of buttons and actions, which change with the highlighted row. A key that stays is not
 * given back in between.
 * @param {(id: any) => void} onPress
 */
function takeShortcuts(onPress) {
    /** @type {Map<string, { id: any, taken: { release: () => void } | null }>} */
    const known = new Map()
    const giveBack = (name) => {
        known.get(name)?.taken?.release()
        known.delete(name)
    }
    return {
        /**
         * @param {{ id: any, mods: string[], key: string }[]} shortcuts
         * @returns {number[]} The places of those that somebody else has
         */
        set(shortcuts) {
            const names = shortcuts.map(({ mods, key }) => [...mods, key].join("+"))
            for (const name of [...known.keys()]) if (!names.includes(name)) giveBack(name)
            shortcuts.forEach(({ id, mods, key }, index) => {
                const name = names[index]
                const before = known.get(name)
                if (before) before.id = id
                else known.set(name, { id, taken: takeKey(mods, key, () => { if (known.has(name)) onPress(known.get(name)?.id) }) })
            })
            return [...names.keys()].filter((index) => !known.get(names[index])?.taken)
        },
        release() { for (const name of [...known.keys()]) giveBack(name) },
    }
}

const MODIFIERS = ["ctrl", "alt", "shift", "cmd"]

/** The modifiers that are held down. */
const heldModifiers = () => hs.eventtap.currentModifiers().filter((name) => MODIFIERS.includes(name))

module.exports = { takeKeys, takeShortcuts, heldModifiers }
