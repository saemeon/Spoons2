// Gives an image one colour. macOS draws a symbol black, which a dark panel does not show.

"use strict"

// Larger than an icon is drawn, for a sharp screen.
const SIDE = 128

// Images that are remembered. Beyond that it starts afresh.
const REMEMBERED = 500

/** @type {Map<string, any>} */
const tinted = new Map()

/**
 * The image as large as the canvas it is tinted on. A canvas draws an image at the resolution it
 * has, and a symbol is small, so it would be blurred.
 */
function enlarge(image) {
    const { w, h } = image.size
    const copy = image.duplicate()
    if (!copy || !(w > 0 && h > 0)) return image
    const scale = SIDE / Math.max(w, h)
    copy.size = new HSSize(w * scale, h * scale)
    return copy
}

/**
 * The image filled with a colour, or as it is when that cannot be drawn.
 * @param {any} image
 * @param {string} name What the image shows, to remember it by
 * @param {string} color
 */
function tint(image, name, color) {
    const key = `${color} ${name}`
    if (!tinted.has(key)) {
        const canvas = hs.canvas.create({ x: 0, y: 0, w: SIDE, h: SIDE })
        try {
            canvas.appendElements([
                { type: "image", image: enlarge(image), frame: { x: 8, y: 8, w: SIDE - 16, h: SIDE - 16 }, imageScaling: "scaleProportionally" },
                { type: "rectangle", action: "fill", fillColor: color, compositeRule: "sourceIn", frame: { x: 0, y: 0, w: SIDE, h: SIDE } },
            ])
            if (tinted.size >= REMEMBERED) tinted.clear()
            tinted.set(key, canvas.imageFromCanvas())
        } finally {
            canvas.destroy()
        }
    }
    return tinted.get(key) ?? image
}

module.exports = { tint }
