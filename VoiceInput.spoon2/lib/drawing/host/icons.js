// A copy. Change drawing/host/icons.js and run `npm run drawing`.
// Makes images of the icons that rows name.

"use strict"

// Images that are remembered. Beyond that it starts afresh.
const REMEMBERED = 500

// Points of the longer side of an image that is drawn anew: more than an icon is drawn with, for a sharp screen.
const SIDE = 128

// Points of the icon of an app or a file, as macOS gives it.
const GIVEN = 32

/** @type {Map<string, any>} */
const images = new Map()

/** @type {Map<string, any>} */
const tinted = new Map()

function load({ app, file, path, symbol }) {
    if (app) return HSImage.fromAppBundle(app)
    if (file) return HSImage.iconForFile(file)
    if (path) return HSImage.fromPath(path)
    if (symbol) return HSImage.fromSymbol(symbol)
    throw new Error("an icon needs app, file, path or symbol")
}

/**
 * A large copy of an image. A canvas draws an image at the resolution it has, and a symbol is small, so it
 * would be blurred. The copy is drawn anew in ordinary colours, also when the image is HDR.
 * @param {any} image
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

/**
 * The image of an icon, or null when there is none.
 * @param {any} icon An `HSImage`, `{ app: bundleID }`, `{ file: path }`, `{ path: imageFile }` or `{ symbol: name }`
 * @param {string} [color] The colour of a symbol. Without one it is black or white, as macOS is light or dark
 * @param {number} [size] How large it is drawn, in points. The icon of an app or a file is then sharp above 32 too
 */
function imageOf(icon, color, size = 0) {
    if (icon instanceof HSImage) return icon
    // Only when it is needed: a large copy takes some milliseconds.
    const large = size > GIVEN && Boolean(icon.app || icon.file)
    const key = `${large} ${JSON.stringify(icon)}`
    if (!images.has(key)) {
        const found = load(icon) ?? null
        const image = found && large ? enlarge(found) : found
        if (images.size >= REMEMBERED) images.clear()
        images.set(key, image)
    }
    const image = images.get(key)
    return image && color && icon.symbol ? tint(image, icon.symbol, color) : image
}

module.exports = { imageOf, enlarge }
