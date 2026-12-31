// Gives an image one colour. macOS draws a symbol black, which a dark panel does not show.

"use strict"

const SIDE = 64

// Images that are remembered. Beyond that it starts afresh.
const REMEMBERED = 500

/** @type {Map<string, any>} */
const tinted = new Map()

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
                { type: "image", image, frame: { x: 4, y: 4, w: SIDE - 8, h: SIDE - 8 }, imageScaling: "scaleProportionally" },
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
