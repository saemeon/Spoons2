// The escape key while it listens, as a hotkey: so it does not reach the app in front.

"use strict"

/**
 * @param {() => void} onPress
 * @returns {{ release: () => void }}
 */
function takeEscape(onPress) {
    const hotkey = hs.hotkey.create([], "escape", onPress)
    hotkey?.enable()
    return { release() { hotkey?.destroy() } }
}

module.exports = { takeEscape }
