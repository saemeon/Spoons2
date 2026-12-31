// The looks: a key panel as data. Sizes are in points; `layers` goes from the bottom to the top.

"use strict"

const PLACES = ["middle", "bottom"]

const BASE = {
    place: "middle", edge: 32,
    margin: 40, padding: 14, gap: 8, radius: 14, shadow: 22,
    titleSize: 13, lineHeight: 22,
    tileWidth: 116, tileHeight: 104, tileRadius: 10,
    // Up to `columns` tiles side by side, and `manyColumns` from `manyTiles` on.
    leastColumns: 3, columns: 4, manyTiles: 13, manyColumns: 6,
    keySize: 15, keyRadius: 6, labelSize: 13, descriptionSize: 11,
    // Where things are in a tile: from its left or right edge, or from both without `w`.
    parts: {
        icon: { left: 12, top: 12, w: 28, h: 28 },
        key: { right: 12, top: 12, w: 26, h: 26 },
        label: { left: 10, right: 10, top: 50, h: 20 },
        description: { left: 10, right: 24, top: 72, h: 18 },
        mark: { right: 10, top: 76, w: 11, h: 11 },
    },
    layers: ["panel", "title", "lines", "tiles", "selection", "icons", "keys", "labels", "descriptions", "marks"],
    colors: {
        dark: {
            background: "#212121F7", border: "#FFFFFF33", text: "#F2F2F2", dim: "#A0A0A6", symbol: "#F2F2F2",
            tile: "#FFFFFF0F", tileBorder: "#FFFFFF14", selection: "#FFFFFF0F", selectionBorder: "#FFFFFF8C", key: "#FFFFFF24",
        },
        light: {
            background: "#F5F5F5F7", border: "#00000033", text: "#1D1D1F", dim: "#66666C", symbol: "#262626",
            tile: "#0000000F", tileBorder: "#00000014", selection: "#0000000F", selectionBorder: "#0000008C", key: "#00000024",
        },
    },
}

/** @type {Record<string, any>} */
const looks = {
    tiles: {},
    // One line for each tile, along the lower edge of the screen.
    guide: {
        place: "bottom",
        tileWidth: 230, tileHeight: 32, tileRadius: 7,
        leastColumns: 1, columns: 4, manyColumns: 4,
        keySize: 13,
        parts: {
            key: { left: 5, top: 5, w: 22, h: 22 },
            icon: { left: 35, top: 7, w: 18, h: 18 },
            label: { left: 61, right: 24, top: 6, h: 20 },
            description: null,
            mark: { right: 7, top: 11, w: 11, h: 11 },
        },
    },
}

const fail = (message) => { throw new Error(`KeyPanel: ${message}`) }

/** Throws when a size, a part or a colour of a look has the wrong type. Names of your own are fine. */
function check(look) {
    for (const [name, value] of Object.entries(BASE)) {
        if (typeof value === "number" && !(typeof look[name] === "number" && look[name] >= 0)) fail(`"${name}" of a look must be a number, 0 or more`)
    }
    if (!(look.tileWidth > 0 && look.tileHeight > 0)) fail('"tileWidth" and "tileHeight" of a look must be more than 0')
    if (!PLACES.includes(look.place)) fail(`"place" of a look must be: ${PLACES.join(" or ")}`)
    for (const [name, part] of Object.entries(look.parts)) {
        const sizes = Object.values(part)
        if (!sizes.every((size) => typeof size === "number") || part.top === undefined || part.h === undefined) fail(`the part "${name}" of a look needs numbers, with "top" and "h"`)
    }
    for (const name of Object.keys(BASE.colors.dark)) {
        if (typeof look.colors[name] !== "string") fail(`the colour "${name}" of a look must be a text such as "#FFFFFF"`)
    }
    if (!Array.isArray(look.layers)) fail('"layers" of a look must be a list')
}

/**
 * Fills a look in: from what it extends, then from the base, with the colours of one appearance.
 * @param {string | Record<string, any>} look A name, or an object that can name another in `extends`
 * @param {"light" | "dark"} appearance
 * @param {any[]} [more] Layers put on top
 * @returns {any}
 */
function resolve(look, appearance, more = []) {
    const chain = []
    for (let next = look; next !== undefined;) {
        const found = typeof next === "string" ? looks[next] : next
        if (!found) fail(`there is no look "${next}". There are: ${Object.keys(looks).join(", ")}`)
        if (chain.includes(found)) fail("a look extends itself")
        chain.unshift(found)
        next = found.extends
    }
    const all = [BASE, ...chain]
    const merged = Object.assign({}, ...all)
    // Colours are either one set, or one for light and one for dark.
    merged.colors = Object.assign({}, ...all.map(({ colors = {} }) => colors.light || colors.dark ? colors[appearance] : colors))
    // A part that is null is taken away.
    const parts = Object.assign({}, ...all.map((one) => one.parts))
    merged.parts = Object.fromEntries(Object.entries(parts).filter(([, part]) => part))
    check(merged)
    merged.layers = [...merged.layers, ...more]
    return merged
}

module.exports = { looks, resolve }
