// What everything is drawn on: one canvas, which changes its size with the number of tiles.

"use strict"

/**
 * @param {{ x: number, y: number, w: number, h: number }} frame On the screen
 * @param {(message: string, x: number, y: number) => void} onMouse Gets the point on the canvas
 */
function createSurface(frame, onMouse) {
    const canvas = hs.canvas.create(frame)
        .level("modalPanel")
        .behaviorList(["canJoinAllSpaces", "fullScreenAuxiliary"])
        // The app in front stays in front.
        .clickActivating(false)
    canvas.canvasMouseEvents(true, true, false, false)
    canvas.mouseCallback((_canvas, message, _id, x, y) => onMouse(message, x, y))

    return {
        place(to) { canvas.setFrame(to) },
        draw(elements) { canvas.replaceElements(elements) },
        show() { canvas.show() },
        destroy() { canvas.destroy() },
    }
}

module.exports = { createSurface }
