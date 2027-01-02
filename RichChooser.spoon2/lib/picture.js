// Draws a panel as a picture, from the same model and layers as a chooser that is open.

"use strict"

const { createGuard } = require("./drawing/report.js")
const { still } = require("./still.js")
const files = require("./drawing/host/themes.js")
const { createPage, systemAppearance } = require("./host/page.js")
const { imageOf, enlarge } = require("./drawing/host/icons.js")

/**
 * @param {Record<string, any>} given The options of `create()`, and `text` for what is in the search field
 * @returns {HSImage | null}
 */
function draw(given) {
    /** @type {Map<any, any>} */
    const copies = new Map()
    // The icons of apps are HDR, and then so is a picture with one of them: most programs show that pale.
    function plain(icon, color) {
        const image = imageOf(icon, color)
        if (!image || image.template || icon.symbol) return image
        if (!copies.has(image)) copies.set(image, enlarge(image))
        return copies.get(image)
    }

    const page = createPage()
    try {
        const { elements, size } = still(given, { appearance: systemAppearance(), files, guards: createGuard("RichChooser"), width: page.width, image: plain })
        return page.pictureOf(elements, size)
    } finally { page.destroy() }
}

module.exports = { draw }
