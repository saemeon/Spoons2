// The real icons of a panel as data that an SVG can hold.

"use strict"

const { imageOf, enlarge } = require("./drawing/host/icons.js")

// Images that are remembered. Beyond that it starts afresh.
const REMEMBERED = 200

/** @type {Map<string, string | null>} */
const made = new Map()

/**
 * An icon for the option `drawing` of an SVG. Nothing when Hammerspoon has no image for it.
 * @param {any} icon
 * @param {string} color The colour of a symbol
 * @returns {{ image: string } | undefined}
 */
function drawing(icon, color) {
    const key = icon instanceof HSImage ? null : JSON.stringify([icon, icon.symbol && color])
    let data = key === null ? undefined : made.get(key)
    if (data === undefined) {
        const image = imageOf(icon, color)
        // The copy of an icon of an app is in ordinary colours: as HDR it would look pale.
        data = (image && (image.template || icon.symbol ? image : enlarge(image)).toDataURL("png")) ?? null
        if (made.size >= REMEMBERED) made.clear()
        if (key !== null) made.set(key, data)
    }
    return data ? { image: data } : undefined
}

module.exports = { drawing }
