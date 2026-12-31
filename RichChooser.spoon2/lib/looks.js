// The looks: a launcher as data. Sizes are in points; `layers` goes from the bottom to the top.

"use strict"

const { chain, merge } = require("./drawing/looks.js")
const { checkRow, checkSlots } = require("./rowcheck.js")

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

/** A mark in two colours, for a highlight that is a strong colour itself. */
const onSelection = (mark, color, selected) => [{ ...mark, color, when: (_row, place) => !place.selected }, { ...mark, color: selected, when: "selected" }]

const DIVIDER = { when: "divides", line: "line" }

// Colours of texts and lines. The others are areas, and can be a list for a gradient.
const PLAIN = ["border", "shadow", "text", "dim", "hint", "accent", "match"]
// Settings that are objects. One that is given changes only what it names.
const OBJECTS = ["keycap", "badge", "button", "row", "header", "footer", "field", "shift"]
const PLACES = ["corner", "row"]
const DESIGNS = ["default", "monospaced", "rounded", "serif"]

const BASE = {
    // The part of the screen's height that is above the panel.
    top: 0.2,
    width: 680, margin: 48, radius: 12, borderWidth: 1, shadow: 26, shadowDrop: 9, inset: 8,
    headerHeight: 28, logoSize: 16, titleSize: 13, fieldHeight: 54, fieldSize: 18, fieldPadding: 20, fieldRadius: 3,
    listHeight: 400, listPadding: 6, rowHeight: 40, rowRadius: 8, rowPadding: 10,
    headingHeight: 28, sectionSize: 11,
    iconSize: 20, labelSize: 14, labelWeight: "medium", descriptionSize: 12.5, footerHeight: 40,
    textDesign: "default",
    // Objects: a short text in a box. A colour is one of the look by its name, or a value.
    keycap: { size: 11, height: 18, gap: 3, padding: 5, radius: 4, color: "text", fill: "keycap", border: null, borderWidth: 1 },
    badge: { size: 10.5, height: 16, padding: 7, radius: 8, color: "accent", fill: "chip", border: null, borderWidth: 1 },
    // A height of 0 is what the line has room for.
    button: {
        size: "descriptionSize", height: 0, padding: 6, gap: 6, space: 6, radius: 6, iconSize: 16,
        color: "text", fill: null, hover: "hover", border: null, borderWidth: 1,
    },
    layers: [
        "panel", "header", "fieldSlots", "chips", "placeholder", "hint", "divider", "empty",
        "headings", "rows", "scrollbar", "footer",
    ],
    row: {
        behind: [HOVER, SELECTION],
        slots: [ICON, { lines: [[LABEL, { ...DESCRIPTION, gap: 8 }]] }, { first: [KEYS, ACCESSORY], gap: 10 }],
    },
    // It is there when one of its marks has something to draw.
    header: { slots: [{ image: "logo", size: "logoSize", gap: 8 }, { lines: [[{ text: "title", size: "titleSize" }]], align: "center" }] },
    // The line of the search field. Its text goes where `input` is.
    field: { slots: [{ input: true }] },
    // A box is only drawn when it floats. A width of 0 is that of the panel.
    footer: {
        floating: false, width: 0, radius: 12, fill: "background", border: "border", borderWidth: 1,
        slots: [{ lines: [[{ text: "text", size: "descriptionSize", color: "dim" }]] }, { buttons: "buttons", gap: 12 }],
    },
    // The menu of actions: what differs from the look it is in.
    menu: {
        // Its place in the panel, and how far it is moved from there: over the right edge.
        place: "row", shift: { x: 16, y: 0 },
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
    // Orange and gold on a warm ground, with an outline and a highlight in bronze.
    standard: {
        borderWidth: 1.5,
        colors: {
            dark: {
                background: "#1F1B18", border: "#C98536", field: "#2A2420", text: "#F5EFE7", dim: "#B5A797", hint: "#7C7064", accent: "#F2AE55", match: "#F2AE55",
                selection: "#8A5826", selectedDim: "#F6E2C6", selectedMatch: "#FFDFA8", line: "#3A322B", hover: "#FFE2B80F", keycap: "#FFE2B822", chip: "#F2AE5538", scrollbar: "#F2AE5560",
            },
            light: {
                background: "#FBF7F1", border: "#D08F40", field: "#FFFFFF", text: "#241C14", dim: "#6F6254", hint: "#A09282", accent: "#9A5410", match: "#9A5410",
                selection: "#F0C38A", selectedDim: "#5C4020", selectedMatch: "#7A3E06", line: "#E8DDCE", hover: "#9A54100D", keycap: "#9A54101C", chip: "#9A541026", scrollbar: "#9A541050",
            },
        },
        row: {
            slots: [
                ICON,
                { lines: [[
                    { ...LABEL, when: (_row, place) => !place.selected },
                    { ...LABEL, matched: "selectedMatch", when: (row, place) => place.selected && row.enabled !== false },
                    { ...LABEL, matched: "selectedMatch", color: "selectedDim", when: (row, place) => place.selected && row.enabled === false },
                    ...onSelection({ ...DESCRIPTION, gap: 8 }, "dim", "selectedDim"),
                ]] },
                { first: [KEYS, ...onSelection(ACCESSORY, "dim", "selectedDim")], gap: 10 },
            ],
        },
        menu: { colors: { dark: { background: "#2A2420", border: "#C98536", selection: "#4D3419" }, light: { background: "#FFFDF9", selection: "#F6E3C8" } } },
    },
    // The least there is: a panel, a label for each row and the highlight.
    plain: {
        headerHeight: 0, footerHeight: 0, headingHeight: 0,
        layers: ["panel", "placeholder", "empty", "rows", "scrollbar"],
        row: { behind: [SELECTION], slots: [{ lines: [[{ ...LABEL, matched: false }]] }] },
    },
    // A large field, rows of two lines, a highlight in a strong colour.
    vivid: {
        width: 620, radius: 14, inset: 10, fieldHeight: 66, fieldSize: 28, fieldPadding: 20,
        listHeight: 448, listPadding: 8, rowHeight: 48, rowRadius: 8, rowPadding: 10,
        iconSize: 32, labelSize: 16, labelWeight: "regular", descriptionSize: 11, headerHeight: 0, footerHeight: 0, headingHeight: 0,
        keycap: { size: 14, height: 18, gap: 1, padding: 0, color: "dim", fill: null },
        layers: ["panel", "fieldSlots", "chips", "placeholder", "hint", "empty", "rows", "scrollbar"],
        row: {
            behind: [HOVER, SELECTION],
            slots: [
                { ...ICON, gap: 12 },
                { lines: [[
                    // Without a colour of its own a label is dim when its row is not enabled.
                    { ...LABEL, matched: false, when: (_row, place) => !place.selected },
                    { ...LABEL, matched: false, color: "selectedText", when: (row, place) => place.selected && row.enabled !== false },
                    { ...LABEL, matched: false, color: "selectedDim", when: (row, place) => place.selected && row.enabled === false },
                ], onSelection(DESCRIPTION, "dim", "selectedDim")] },
                { first: [KEYS, ...onSelection(ACCESSORY, "dim", "selectedDim")], gap: 10 },
            ],
        },
        colors: {
            dark: { background: "#2A2A31", border: "#4B4B55", accent: "#A9A4E4", match: "#BDB8F2", selection: "#5A54A6", selectedText: "#FFFFFF", selectedDim: "#DAD8F2", dim: "#A2A2AA" },
            light: { background: "#F3F3F6", border: "#C8C8D0", accent: "#5A54A6", match: "#5A54A6", selection: "#5A54A6", selectedText: "#FFFFFF", selectedDim: "#DEDCF5" },
        },
        menu: {
            keycap: { size: 11, padding: 5, fill: "keycap", color: "text" },
            row: { slots: [{ ...ICON, when: (row) => Boolean(row.icon) }, { lines: [[{ ...LABEL, matched: false }]] }, { ...KEYS, gap: 10 }] },
            colors: { dark: { selection: "#FFFFFF1C" }, light: { selection: "#5A54A626" } },
        },
    },
    // Rows of two lines, a large icon, no header and no footer.
    large: {
        radius: 22, fieldHeight: 61, fieldSize: 24, fieldPadding: 22, listHeight: 420, listPadding: 8,
        rowHeight: 52, rowRadius: 12, iconSize: 32, headerHeight: 0, footerHeight: 0,
        layers: ["panel", "fieldSlots", "chips", "placeholder", "hint", "divider", "empty", "headings", "rows", "scrollbar"],
        row: { slots: [{ ...ICON, gap: 12 }, { lines: [[LABEL], [DESCRIPTION]] }, { first: [KEYS, ACCESSORY], gap: 10 }] },
        colors: {
            dark: { background: "#262629", border: "#505055", selection: "#FFFFFF24" },
            light: { background: "#F4F4F6", border: "#C4C4CA", selection: "#0000001A" },
        },
    },
    compact: {
        width: 600, radius: 8, inset: 6, fieldHeight: 38, fieldSize: 13, fieldPadding: 14,
        listHeight: 440, listPadding: 4, rowHeight: 24, rowRadius: 3, rowPadding: 8,
        headingHeight: 0, titleSize: 12, labelSize: 13, labelWeight: "regular", descriptionSize: 12, footerHeight: 30,
        menu: { width: 260, radius: 6, rowHeight: 24, rowRadius: 3, listPadding: 4 },
        layers: [
            "panel", "header", "fieldBox", "fieldSlots", "chips", "placeholder", "hint", "empty",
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
        if (key === "slots") continue
        if (key === "size" && typeof given === "string" && typeof look[given] === "number") continue
        if (typeof value === "boolean") {
            if (typeof given !== "boolean") throw new Error(`RichChooser: "${name}.${key}" of a look must be true or false`)
        } else if (typeof value === "number" || key === "size") {
            if (!(given >= 0)) throw new Error(`RichChooser: "${name}.${key}" of a look must be 0 or more`)
        } else if (typeof given !== "string" && !(given === null && key !== "color")) {
            throw new Error(`RichChooser: "${name}.${key}" of a look must be a colour, or the name of one${key === "color" ? "" : ", or null for none"}`)
        }
    }
}

/** Throws when a size or a colour of a look has the wrong type. Names of your own are fine. */
function check(look) {
    for (const [name, value] of Object.entries(BASE)) {
        if (["colors", "layers", "row", "menu"].includes(name)) continue
        const given = look[name]
        // A weight can be a name or a number.
        if (name !== "labelWeight" && typeof given !== typeof value) throw new Error(`RichChooser: "${name}" of a look must be a ${typeof value}`)
        if (typeof given === "number" && !(given >= 0)) throw new Error(`RichChooser: "${name}" of a look must be 0 or more`)
    }
    checkObject(look, "keycap")
    checkObject(look, "badge")
    checkObject(look, "button")
    checkObject(look, "footer")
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
    checkSlots(look.header.slots, look, "header")
    checkSlots(look.footer.slots, look, "footer")
    checkSlots(look.field.slots, look, "field")
}

function checkPlace({ place, shift }) {
    if (!PLACES.includes(place)) throw new Error(`RichChooser: "menu.place" of a look must be one of: ${PLACES.join(", ")}`)
    if (!Number.isFinite(shift?.x) || !Number.isFinite(shift.y)) throw new Error('RichChooser: "menu.shift" of a look must be { x, y }, in points')
}

/**
 * Fills a look in: from what it extends, then from the base, with the colours of one appearance.
 * @param {string | Record<string, any>} look A name, or an object that can name another in `extends`
 * @param {"light" | "dark"} appearance
 * @param {any[]} [more] Layers put on top
 * @returns {any}
 */
function resolve(look, appearance, more = []) {
    const all = [BASE, ...chain(look, looks, "RichChooser")]
    const merged = merge(all, appearance, OBJECTS)
    // The menu has all sizes and colours of the look but for its own.
    merged.menu = merge([{ ...merged, menu: undefined }, ...all.map(({ menu }) => menu ?? {})], appearance, OBJECTS)
    check(merged)
    check(merged.menu)
    checkPlace(merged.menu)
    merged.layers = [...merged.layers, ...more]
    return merged
}

module.exports = { looks, resolve }
