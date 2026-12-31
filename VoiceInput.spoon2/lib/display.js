// The built-in display. One of your own has the same two functions.

"use strict"

const { frameOn, draw } = require("./drawing.js")
const { createSurface, mainScreen } = require("./host/surface.js")

/** @returns {{ show: (state: { phase: string, text: string }) => void, remove: () => void } | null} Null without a screen */
function createDisplay() {
    const screen = mainScreen()
    if (!screen) return null
    const surface = createSurface(frameOn(screen))
    let shown = false
    return {
        show(state) {
            surface.draw(draw(state))
            if (!shown) surface.show()
            shown = true
        },
        remove() { surface.destroy() },
    }
}

module.exports = { createDisplay }
