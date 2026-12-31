// What everything is drawn on: one canvas right below the search field. It has the largest size
// the panel can get, so that no window is resized while typing.

"use strict"

// Texts whose width is remembered. Beyond that it starts afresh.
const REMEMBERED = 5000

// Pictures of texts that are remembered, also for the next chooser. Beyond that it starts afresh. One of
// a label takes about 30 KB.
const PICTURES = 500

// Seconds from a typed letter to the panel. The app shows the letter first, in the frame before.
const LATER = 0.008

/** @type {Map<string, any>} */
const pictures = new Map()

/** Where the picture of a text begins, as a share of the room that is left. */
const SHARE = { left: 0, center: 0.5, right: 1 }

/** On a whole pixel, of which a point has two: between two of them a picture is blurred. */
const onPixel = (at) => Math.round(at * 2) / 2

/**
 * Makes pictures of texts. A canvas makes one of each of its texts at every redraw, which is most of
 * what a redraw costs; an image that it knows is nearly free.
 * @param {(text: string, font: any) => number} width
 */
function createPictures(width) {
    // A canvas that is never shown.
    /** @type {any} */
    let page = null

    function make(element, size) {
        page ??= hs.canvas.create({ x: 0, y: 0, ...size })
        page.setSize(size).replaceElements([element])
        return page.imageFromCanvas()
    }

    return {
        /** The element that draws a text as a picture, or the text itself when that cannot be. */
        of(element) {
            const { frame, textAlignment = "left", ...look } = element
            const share = SHARE[textAlignment]
            if (!element.text || share === undefined || !(frame?.w > 0)) return element
            const natural = width(element.text, element)
            // A text that is cut depends on its room, and fills it.
            const w = natural <= frame.w ? Math.ceil(natural) : frame.w
            const size = { w: Math.ceil(w), h: Math.ceil(frame.h) }
            const key = JSON.stringify([look, w, size.h])
            let image = pictures.get(key)
            if (!image) {
                image = make({ ...look, textAlignment: "left", frame: { x: 0, y: 0, w, h: size.h } }, size)
                if (!image) return element
                if (pictures.size >= PICTURES) pictures.clear()
                pictures.set(key, image)
            }
            return {
                type: "image", image, imageScaling: "none", imageAlignment: "topLeft",
                frame: { x: onPixel(frame.x + share * Math.max(0, frame.w - w)), y: onPixel(frame.y), ...size },
            }
        },
        destroy() { page?.destroy(); page = null },
    }
}

/**
 * @param {{ x: number, y: number, w: number, h: number }} frame On the screen
 * @param {(message: string, x: number, y: number) => void} onMouse Gets the point on the canvas
 * @param {boolean} [sharp] Whether the screen has two pixels for a point, as the pictures of texts have. On another
 *   one texts are drawn as texts
 */
function createSurface(frame, onMouse, sharp = false) {
    /** @type {Map<string, number>} */
    const widths = new Map()
    const canvas = hs.canvas.create(frame)
        .levelValue(hs.canvas.windowLevels.floating - 1)
        .behaviorList(["canJoinAllSpaces", "fullScreenAuxiliary"])
        .clickActivating(false)
    canvas.canvasMouseEvents(true, true, true, true)
    canvas.mouseCallback((_canvas, message, _id, x, y) => onMouse(message, x, y))

    /** The width of a text on one line. */
    function width(text, font) {
        if (!text) return 0
        const key = `${font.textSize} ${font.textWeight ?? ""} ${font.textDesign ?? ""} ${text}`
        const known = widths.get(key)
        if (known !== undefined) return known
        const { w = 0 } = /** @type {any} */ (canvas.minimumTextSize(font, text))
        if (widths.size >= REMEMBERED) widths.clear()
        widths.set(key, w)
        return w
    }

    const texts = createPictures(width)
    /** @type {any[]} */
    let waiting = []
    /** @type {any} */
    let timer = null

    function paint() {
        timer = null
        canvas.replaceElements(sharp ? waiting.map((one) => one.type === "text" ? texts.of(one) : one) : waiting)
    }

    return {
        get frame() { return frame },
        width,

        /** Puts it somewhere else on the screen. */
        move(to) {
            frame = to
            canvas.setFrame(to)
        },

        /**
         * Draws the panel.
         * @param {any[]} elements
         * @param {boolean} [later] Whether the search field may show a typed letter first. What is drawn
         *   until then takes the place of this, so that fast typing skips panels
         */
        draw(elements, later = false) {
            waiting = elements
            if (timer) return
            if (later) timer = hs.timer.doAfter(LATER, paint)
            else paint()
        },
        show() { canvas.show() },
        destroy() {
            timer?.stop()
            timer = null
            texts.destroy()
            canvas.destroy()
        },
    }
}

module.exports = { createSurface }
