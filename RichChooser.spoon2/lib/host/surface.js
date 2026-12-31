// What everything is drawn on: one canvas right below the search field. It has the largest size
// the panel can get, so that no window is resized while typing.

"use strict"

// Texts whose width is remembered. Beyond that it starts afresh.
const REMEMBERED = 5000

/**
 * @param {{ x: number, y: number, w: number, h: number }} frame On the screen
 * @param {(message: string, x: number, y: number) => void} onMouse Gets the point on the canvas
 */
function createSurface(frame, onMouse) {
    /** @type {Map<string, number>} */
    const widths = new Map()
    const canvas = hs.canvas.create(frame)
        .levelValue(hs.canvas.windowLevels.floating - 1)
        .behaviorList(["canJoinAllSpaces", "fullScreenAuxiliary"])
        .clickActivating(false)
    canvas.canvasMouseEvents(true, true, true, true)
    canvas.mouseCallback((_canvas, message, _id, x, y) => onMouse(message, x, y))

    return {
        frame,

        /** The width of a text on one line. */
        width(text, font) {
            if (!text) return 0
            const key = `${font.textSize} ${font.textWeight ?? ""} ${font.textDesign ?? ""} ${text}`
            const known = widths.get(key)
            if (known !== undefined) return known
            const { w = 0 } = /** @type {any} */ (canvas.minimumTextSize(font, text))
            if (widths.size >= REMEMBERED) widths.clear()
            widths.set(key, w)
            return w
        },

        draw(elements) { canvas.replaceElements(elements) },
        show() { canvas.show() },
        destroy() { canvas.destroy() },
    }
}

module.exports = { createSurface }
