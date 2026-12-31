// What the display is drawn on: a canvas that takes no clicks and no keyboard.

"use strict"

/** The frame of the main screen, or null when there is none. */
const mainScreen = () => hs.screen.main()?.frame ?? null

/** Whether macOS is light or dark now. @returns {"light" | "dark"} */
const appearance = () => hs.hostinfo.interfaceStyle() === "dark" ? "dark" : "light"

/** @param {{ x: number, y: number, w: number, h: number }} frame On the screen */
function createSurface(frame) {
    const canvas = hs.canvas.create(frame)
        .level("modalPanel")
        .behaviorList(["canJoinAllSpaces", "fullScreenAuxiliary"])
        .clickActivating(false)
        .ignoreMouseEvents(true)
    return {
        draw(elements) { canvas.replaceElements(elements) },
        show() { canvas.show() },
        destroy() { canvas.destroy() },
    }
}

module.exports = { appearance, mainScreen, createSurface }
