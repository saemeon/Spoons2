// The built-in display. One of your own has the same two functions.

"use strict"

const { colorsOf } = require("./drawing/theming.js")
const themeFiles = require("./drawing/host/themes.js")
const { frameOn, draw } = require("./panel.js")
const { appearance, createSurface, mainScreen } = require("./host/surface.js")

/**
 * The colours of a theme as macOS is now, light or dark. Throws for a theme that is not there.
 * @param {any} theme
 */
const colorsFor = (theme) => colorsOf(theme, appearance(), "VoiceInput", themeFiles).colors

/**
 * @param {Record<string, any>} colors
 * @returns {{ show: (state: { phase: string, text: string }) => void, remove: () => void } | null} Null without a screen
 */
function createDisplay(colors) {
    const screen = mainScreen()
    if (!screen) return null
    const surface = createSurface(frameOn(screen))
    let shown = false
    return {
        show(state) {
            surface.draw(draw(state, colors))
            if (!shown) surface.show()
            shown = true
        },
        remove() { surface.destroy() },
    }
}

module.exports = { colorsFor, createDisplay }
