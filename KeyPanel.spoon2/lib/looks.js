// A look: a layout and a theme put together, for one appearance. This is what the panel is drawn from.

"use strict"

const { layoutsOf, merge } = require("./drawing/looks.js")
const { colorsOf } = require("./drawing/theming.js")
const { BASE, layouts } = require("./layouts.js")

const PLACES = ["middle", "bottom"]
const COLORS = ["background", "border", "shadow", "text", "dim", "symbol", "tile", "tileBorder", "selection", "selectionBorder", "key"]
// These can be a list for a gradient.
const AREAS = ["background", "tile", "selection", "key"]

const fail = (message) => { throw new Error(`KeyPanel: ${message}`) }

/** Throws when a size, a part or a colour of a layout has the wrong type. Names of your own are fine. */
function check(look) {
    for (const [name, value] of Object.entries(BASE)) {
        if (typeof value === "number" && !(typeof look[name] === "number" && look[name] >= 0)) fail(`"${name}" of a layout must be a number, 0 or more`)
    }
    if (!(look.tileWidth > 0 && look.tileHeight > 0)) fail('"tileWidth" and "tileHeight" of a layout must be more than 0')
    if (!PLACES.includes(look.place)) fail(`"place" of a layout must be: ${PLACES.join(" or ")}`)
    for (const [name, part] of Object.entries(look.parts)) {
        const sizes = Object.values(part)
        if (!sizes.every((size) => typeof size === "number") || part.top === undefined || part.h === undefined) fail(`the part "${name}" of a layout needs numbers, with "top" and "h"`)
    }
    for (const name of COLORS) {
        const color = look.colors[name]
        if (AREAS.includes(name) && Array.isArray(color) && color.length > 1 && color.every((one) => typeof one === "string")) continue
        if (typeof color !== "string") fail(`the colour "${name}" of a theme must be a text such as "#FFFFFF"${AREAS.includes(name) ? ", or a list of two or more" : ""}`)
    }
    if (!Array.isArray(look.layers)) fail('"layers" of a layout must be a list')
}

/** What only a panel of tiles has, from the colours that every theme has. A theme can name these itself. */
const withTiles = (colors) => ({
    symbol: colors.text, tile: colors.hover, tileBorder: colors.line, selectionBorder: colors.accent, key: colors.keycap, ...colors,
})

/**
 * Puts a layout and a theme together. What they leave open comes from the bases of both.
 * @param {{ layout?: any, theme?: any, layers?: any[] }} options Each a name, or an object that can name another in `extends`; and layers put on top
 * @param {"light" | "dark"} appearance
 * @param {{ extensions: () => string[], read: (path: string) => string | null }} [files] Where the themes for VS Code are
 * @returns {any}
 */
function resolve({ layout, theme, layers }, appearance, files) {
    const colors = withTiles(colorsOf(theme ?? "Amber", appearance, "KeyPanel", files).colors)
    const look = merge([BASE, ...layoutsOf(layout ?? "tiles", layouts, "KeyPanel"), { colors }], appearance, ["parts"])
    // A part that is null is taken away.
    look.parts = Object.fromEntries(Object.entries(look.parts).filter(([, part]) => part))
    check(look)
    look.layers = [...look.layers, ...layers ?? []]
    return look
}

module.exports = { resolve }
