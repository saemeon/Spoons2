// The looks: a launcher as data. Sizes are in points; `layers` goes from the bottom to the top.

"use strict"

const { checkRow } = require("./rowcheck.js")

// The marks that rows are made of. `text`, `image`, `keys` and `badge` name a field of the row, sizes and
// colours name those of the look. See devdocs/design-core.md.
const ICON = { image: "icon", size: "iconSize", gap: 10 }
const LABEL = { text: "label", size: "labelSize", weight: "labelWeight", matched: true }
const DESCRIPTION = { text: "description", size: "descriptionSize", color: "dim" }
const KEYS = { keys: "keys" }
const ACCESSORY = { text: "accessory", size: "descriptionSize", color: "dim" }
const SECTION = { text: "section", when: "starts", size: "sectionSize", color: "accent" }
const HOVER = { when: "hovered", fill: "hover", radius: "rowRadius" }
const SELECTION = { when: "selected", fill: "selection", radius: "rowRadius" }

const DIVIDER = { when: "divides", line: "line" }

// Colours of texts and lines. The others are areas, and can be a list for a gradient.
const PLAIN = ["border", "shadow", "text", "dim", "hint", "accent", "match"]
const DESIGNS = ["default", "monospaced", "rounded", "serif"]

const BASE = {
    // The part of the screen's height that is above the panel.
    top: 0.2,
    width: 680, margin: 48, radius: 12, borderWidth: 1, shadow: 26, shadowDrop: 9, inset: 8,
    headerHeight: 28, logoSize: 16, fieldHeight: 54, fieldSize: 18, fieldPadding: 20, fieldRadius: 3,
    listHeight: 400, listPadding: 6, rowHeight: 40, rowRadius: 8, rowPadding: 10,
    headingHeight: 28, sectionSize: 11,
    iconSize: 20, labelSize: 14, labelWeight: "medium", descriptionSize: 12.5, footerHeight: 40,
    textDesign: "default",
    // Objects: a short text in a box. A colour is one of the look by its name, or a value.
    keycap: { size: 11, height: 18, gap: 3, padding: 5, radius: 4, color: "text", fill: "keycap", border: null, borderWidth: 1 },
    badge: { size: 10.5, height: 16, padding: 7, radius: 8, color: "accent", fill: "chip", border: null, borderWidth: 1 },
    layers: [
        "panel", "title", "logo", "chips", "placeholder", "hint", "divider", "empty",
        "headings", "rows", "scrollbar", "footer",
    ],
    row: {
        behind: [HOVER, SELECTION],
        slots: [ICON, { lines: [[LABEL, { ...DESCRIPTION, gap: 8 }]] }, { first: [KEYS, ACCESSORY], gap: 10 }],
    },
    // The menu of actions: what differs from the look it is in.
    menu: {
        width: 300, radius: 10, shadow: 18, shadowDrop: 6, inset: 5,
        headerHeight: 0, fieldHeight: 0, footerHeight: 0, headingHeight: 0,
        listHeight: 270, listPadding: 5, rowHeight: 32, rowRadius: 6, rowPadding: 9, iconSize: 16, labelSize: 13,
        layers: ["panel", "headings", "rows", "scrollbar"],
        row: {
            behind: [HOVER, SELECTION, DIVIDER],
            slots: [{ ...ICON, when: (row) => Boolean(row.icon) }, { lines: [[LABEL]] }, { ...KEYS, gap: 10 }],
        },
        colors: { dark: { background: "#2B2B2F", border: "#56565B" }, light: { background: "#FFFFFF" } },
    },
    colors: {
        dark: {
            background: "#1C1C1F", border: "#48484C", shadow: "#00000066", field: "#2A2A2E", text: "#F2F2F2", dim: "#97979D", hint: "#6E6E75", accent: "#4DAAFC", match: "#6CB6FF",
            line: "#36363A", selection: "#FFFFFF1C", hover: "#FFFFFF0D", keycap: "#FFFFFF1C", chip: "#4DAAFC40", scrollbar: "#FFFFFF40",
        },
        light: {
            background: "#FBFBFC", border: "#C9C9CE", shadow: "#00000066", field: "#FFFFFF", text: "#1D1D1F", dim: "#6E6E75", hint: "#9A9AA1", accent: "#0A5BD0", match: "#0A5BD0",
            line: "#DEDEE2", selection: "#00000014", hover: "#0000000A", keycap: "#00000012", chip: "#0A5BD026", scrollbar: "#00000040",
        },
    },
}

/** @type {Record<string, any>} */
const looks = {
    standard: {},
    // Rows of two lines, a large icon, no header and no footer.
    large: {
        radius: 22, fieldHeight: 61, fieldSize: 24, fieldPadding: 22, listHeight: 420, listPadding: 8,
        rowHeight: 52, rowRadius: 12, iconSize: 32, headerHeight: 0, footerHeight: 0,
        layers: ["panel", "chips", "placeholder", "hint", "divider", "empty", "headings", "rows", "scrollbar"],
        row: { slots: [{ ...ICON, gap: 12 }, { lines: [[LABEL], [DESCRIPTION]] }, { first: [KEYS, ACCESSORY], gap: 10 }] },
        colors: {
            dark: { background: "#262629", border: "#505055", selection: "#FFFFFF24" },
            light: { background: "#F4F4F6", border: "#C4C4CA", selection: "#0000001A" },
        },
    },
    compact: {
        width: 600, radius: 8, inset: 6, fieldHeight: 38, fieldSize: 13, fieldPadding: 14,
        listHeight: 440, listPadding: 4, rowHeight: 24, rowRadius: 3, rowPadding: 8,
        headingHeight: 0, labelSize: 13, labelWeight: "regular", descriptionSize: 12, footerHeight: 30,
        menu: { width: 260, radius: 6, rowHeight: 24, rowRadius: 3, listPadding: 4 },
        layers: [
            "panel", "title", "logo", "fieldBox", "chips", "placeholder", "hint", "empty",
            "rows", "scrollbar", "footer",
        ],
        row: {
            behind: [HOVER, SELECTION, DIVIDER],
            slots: [{ lines: [[LABEL, { ...DESCRIPTION, gap: 8 }]] }, { first: [SECTION, KEYS, ACCESSORY], gap: 10 }],
        },
        colors: {
            dark: { background: "#222226", border: "#454549", field: "#313136", text: "#CCCCCC", accent: "#3794FF", match: "#4DAAFC", line: "#45454A", selection: "#04395E", hover: "#2A2D2E" },
            light: { background: "#F8F8F8", accent: "#005FB8", match: "#0066BF", line: "#D4D4D4", selection: "#D6EBFF", hover: "#EDEDED" },
        },
    },
}

function checkObject(look, name) {
    for (const [key, value] of Object.entries(BASE[name])) {
        const given = look[name][key]
        if (typeof value === "number") {
            if (!(given >= 0)) throw new Error(`RichChooser: "${name}.${key}" of a look must be 0 or more`)
        } else if (typeof given !== "string" && !(given === null && key !== "color")) {
            throw new Error(`RichChooser: "${name}.${key}" of a look must be a colour, or the name of one${key === "color" ? "" : ", or null for none"}`)
        }
    }
}

/** Throws when a size or a colour of a look has the wrong type. Names of your own are fine. */
function check(look) {
    for (const [name, value] of Object.entries(BASE)) {
        if (name === "colors" || name === "layers" || name === "row" || name === "menu") continue
        const given = look[name]
        // A weight can be a name or a number.
        if (name !== "labelWeight" && typeof given !== typeof value) throw new Error(`RichChooser: "${name}" of a look must be a ${typeof value}`)
        if (typeof given === "number" && !(given >= 0)) throw new Error(`RichChooser: "${name}" of a look must be 0 or more`)
    }
    checkObject(look, "keycap")
    checkObject(look, "badge")
    for (const name of Object.keys(BASE.colors.dark)) {
        const color = look.colors[name]
        if (Array.isArray(color) && color.length > 1 && color.every((one) => typeof one === "string") && !PLAIN.includes(name)) continue
        if (typeof color !== "string") throw new Error(`RichChooser: the colour "${name}" of a look must be a text such as "#FFFFFF"${PLAIN.includes(name) ? "" : ", or a list of two or more"}`)
    }
    if (!DESIGNS.includes(look.textDesign)) throw new Error(`RichChooser: "textDesign" of a look must be one of: ${DESIGNS.join(", ")}`)
    if (look.top >= 1) throw new Error('RichChooser: "top" of a look must be less than 1, as a part of the screen')
    if (!(look.rowHeight > 0)) throw new Error('RichChooser: "rowHeight" of a look must be more than 0')
    if (!Array.isArray(look.layers)) throw new Error('RichChooser: "layers" of a look must be a list')
    checkRow(look)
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
    const merged = merge(all, appearance)
    // The menu has all sizes and colours of the look but for its own.
    merged.menu = merge([{ ...merged, menu: undefined }, ...all.map(({ menu }) => menu ?? {})], appearance)
    check(merged)
    check(merged.menu)
    merged.layers = [...merged.layers, ...more]
    return merged
}

/**
 * Puts looks over each other. Colours are either one set, or one for light and one for dark.
 * @param {any[]} all
 * @param {"light" | "dark"} appearance
 */
function merge(all, appearance) {
    return Object.assign({}, ...all, {
        colors: Object.assign({}, ...all.map(({ colors = {} }) => colors.light || colors.dark ? colors[appearance] : colors)),
        keycap: Object.assign({}, ...all.map(({ keycap }) => keycap)),
        badge: Object.assign({}, ...all.map(({ badge }) => badge)),
        row: Object.assign({}, ...all.map(({ row }) => row)),
    })
}

module.exports = { looks, resolve }
