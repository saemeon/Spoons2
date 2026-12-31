// A canvas that is never shown, to draw a panel as a picture. It opens no window and takes no keys.

"use strict"

const systemAppearance = () => hs.hostinfo.interfaceStyle() === "dark" ? "dark" : "light"

// Points of the longer side of an icon: enough for the largest of a look, also with one pixel for a point.
const ICON = 128

/**
 * A copy of an icon in ordinary colours. The icons of apps are HDR, and then so is a picture with one of them:
 * most programs show that pale. Hammerspoon draws an image anew when it gets a size.
 * @param {HSImage} image
 */
function plain(image) {
    // A symbol has no colours, and would lose that it follows the appearance.
    if (image.template) return image
    const copy = image.duplicate()
    const { w = 0, h = 0 } = copy?.size ?? {}
    if (!copy || !(w > 0 && h > 0)) return image
    const by = ICON / Math.max(w, h)
    copy.size = new HSSize(w * by, h * by)
    return copy
}

function createPage() {
    /** @type {Map<HSImage, HSImage>} */
    const icons = new Map()
    const canvas = hs.canvas.create({ x: 0, y: 0, w: 1, h: 1 })
    return {
        /** The width of a text on one line. */
        width: (text, font) => text ? /** @type {any} */ (canvas.minimumTextSize(font, text)).w ?? 0 : 0,
        /** An icon as the picture needs it. */
        icon(image) {
            if (!icons.has(image)) icons.set(image, plain(image))
            return icons.get(image)
        },
        /** The picture of the elements, or null when none can be made. */
        pictureOf: (elements, size) => canvas.setSize(size).replaceElements(elements).imageFromCanvas() ?? null,
        destroy() { canvas.destroy() },
    }
}

module.exports = { createPage, systemAppearance }
