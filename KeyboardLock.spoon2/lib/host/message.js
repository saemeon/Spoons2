// What the message is drawn on: a canvas above everything, that takes clicks.

"use strict"

/**
 * Shows an empty message on the main screen. Throws when it cannot, and leaves nothing behind.
 * @param {(screen: any) => { x: number, y: number, w: number, h: number }} place Its frame for that of the screen
 * @param {() => void} onClick
 */
function showMessage(place, onClick) {
    const screen = hs.screen.main()
    if (!screen) throw new Error("there is no screen for the message")
    const canvas = hs.canvas.create(place(screen.frame))
    try {
        canvas
            .level("screenSaver")
            .behaviorList(["canJoinAllSpaces", "fullScreenAuxiliary"])
            // The app in front stays in front.
            .clickActivating(false)
            .canvasMouseEvents(true, true, false, false, true, false)
            .mouseCallback(() => onClick())
            .show()
    } catch (error) {
        canvas.destroy()
        throw error
    }
    return {
        draw(elements) { canvas.replaceElements(elements) },
        isShown: () => canvas.isShowing(),
        remove() { canvas.destroy() },
    }
}

module.exports = { showMessage }
