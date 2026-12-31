// Makes images of the icons that rows name.

"use strict"

/** @type {Map<string, any>} */
const images = new Map()

function load({ app, file, path, symbol }) {
    if (app) return HSImage.fromAppBundle(app)
    if (file) return HSImage.iconForFile(file)
    if (path) return HSImage.fromPath(path)
    if (symbol) return HSImage.fromSymbol(symbol)
    throw new Error("an icon needs app, file, path or symbol")
}

/**
 * The image of an icon, or null when there is none.
 * @param {any} icon An `HSImage`, `{ app: bundleID }`, `{ file: path }`, `{ path: imageFile }` or `{ symbol: name }`
 */
function imageOf(icon) {
    if (icon instanceof HSImage) return icon
    const key = JSON.stringify(icon)
    if (!images.has(key)) images.set(key, load(icon) ?? null)
    return images.get(key)
}

module.exports = { imageOf }
