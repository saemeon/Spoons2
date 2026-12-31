// The looks: a launcher as data. Sizes are in points; `layers` goes from the bottom to the top.

"use strict"

const BASE = {
    width: 680, margin: 48, radius: 12, shadow: 26, inset: 8,
    headerHeight: 28, logoSize: 16, fieldHeight: 54, fieldSize: 18, fieldPadding: 20,
    listHeight: 400, listPadding: 6, rowHeight: 40, rowRadius: 8, rowPadding: 10,
    headingHeight: 28, sectionNames: false, sectionSize: 11,
    iconSize: 20, labelSize: 14, labelWeight: "medium", descriptionSize: 12.5, footerHeight: 40,
    keycap: { size: 11, height: 18, gap: 3 },
    layers: [
        "panel", "title", "logo", "chips", "placeholder", "hint", "divider", "empty",
        "headings", "hover", "selection", "icons", "labels", "accessories", "scrollbar", "footer",
    ],
    colors: {
        dark: {
            background: "#1C1C1F", border: "#48484C", field: "#2A2A2E", text: "#F2F2F2", dim: "#97979D", hint: "#6E6E75", accent: "#4DAAFC", match: "#6CB6FF",
            line: "#36363A", selection: "#FFFFFF1C", hover: "#FFFFFF0D", keycap: "#FFFFFF1C", chip: "#4DAAFC40", scrollbar: "#FFFFFF40",
        },
        light: {
            background: "#FBFBFC", border: "#C9C9CE", field: "#FFFFFF", text: "#1D1D1F", dim: "#6E6E75", hint: "#9A9AA1", accent: "#0A5BD0", match: "#0A5BD0",
            line: "#DEDEE2", selection: "#00000014", hover: "#0000000A", keycap: "#00000012", chip: "#0A5BD026", scrollbar: "#00000040",
        },
    },
}

/** @type {Record<string, any>} */
const looks = {
    raycast: {},
    vscode: {
        width: 600, radius: 8, inset: 6, fieldHeight: 38, fieldSize: 13, fieldPadding: 14,
        listHeight: 440, listPadding: 4, rowHeight: 24, rowRadius: 3, rowPadding: 8,
        headingHeight: 0, sectionNames: true, iconSize: 0, labelSize: 13, labelWeight: "regular", descriptionSize: 12, footerHeight: 30,
        layers: [
            "panel", "title", "logo", "fieldBox", "chips", "placeholder", "hint", "empty",
            "hover", "selection", "separators", "labels", "accessories", "sectionNames", "scrollbar", "footer",
        ],
        colors: {
            dark: { background: "#222226", border: "#454549", field: "#313136", text: "#CCCCCC", accent: "#3794FF", match: "#4DAAFC", line: "#45454A", selection: "#04395E", hover: "#2A2D2E" },
            light: { background: "#F8F8F8", accent: "#005FB8", match: "#0066BF", line: "#D4D4D4", selection: "#D6EBFF", hover: "#EDEDED" },
        },
    },
}

/** Throws when a size or a colour of a look has the wrong type. Names of your own are fine. */
function check(look) {
    for (const [name, value] of Object.entries(BASE)) {
        if (name === "colors" || name === "layers") continue
        const given = look[name]
        // A weight can be a name or a number.
        if (name !== "labelWeight" && typeof given !== typeof value) throw new Error(`RichChooser: "${name}" of a look must be a ${typeof value}`)
        if (typeof given === "number" && !(given >= 0)) throw new Error(`RichChooser: "${name}" of a look must be 0 or more`)
    }
    for (const name of Object.keys(BASE.keycap)) {
        if (!(look.keycap[name] >= 0)) throw new Error(`RichChooser: "keycap.${name}" of a look must be 0 or more`)
    }
    for (const name of Object.keys(BASE.colors.dark)) {
        if (typeof look.colors[name] !== "string") throw new Error(`RichChooser: the colour "${name}" of a look must be a text such as "#FFFFFF"`)
    }
    if (!(look.rowHeight > 0)) throw new Error('RichChooser: "rowHeight" of a look must be more than 0')
    if (!Array.isArray(look.layers)) throw new Error('RichChooser: "layers" of a look must be a list')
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
        if (!found) throw new Error(`RichChooser: there is no look "${next}". There are: ${Object.keys(looks).join(", ")}`)
        if (chain.includes(found)) throw new Error("RichChooser: a look extends itself")
        chain.unshift(found)
        next = found.extends
    }
    const all = [BASE, ...chain]
    const merged = Object.assign({}, ...all)
    // Colours are either one set, or one for light and one for dark.
    merged.colors = Object.assign({}, ...all.map(({ colors = {} }) => colors.light || colors.dark ? colors[appearance] : colors))
    merged.keycap = Object.assign({}, ...all.map(({ keycap }) => keycap))
    check(merged)
    merged.layers = [...merged.layers, ...more]
    return merged
}

module.exports = { looks, resolve }
