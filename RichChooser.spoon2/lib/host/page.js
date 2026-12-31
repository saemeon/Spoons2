// A canvas that is never shown, to draw a panel as a picture. It opens no window and takes no keys.

"use strict"

const systemAppearance = () => hs.hostinfo.interfaceStyle() === "dark" ? "dark" : "light"

function createPage() {
    const canvas = hs.canvas.create({ x: 0, y: 0, w: 1, h: 1 })
    return {
        /** The width of a text on one line. */
        width: (text, font) => text ? /** @type {any} */ (canvas.minimumTextSize(font, text)).w ?? 0 : 0,
        /** The picture of the elements, or null when none can be made. */
        pictureOf: (elements, size) => canvas.setSize(size).replaceElements(elements).imageFromCanvas() ?? null,
        destroy() { canvas.destroy() },
    }
}

module.exports = { createPage, systemAppearance }
