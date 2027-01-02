// The layouts: sizes, and what the panel is made of. Sizes are in points; `layers` goes from the bottom to
// the top. No colours: those are in drawing/themes.js.

"use strict"

// The marks that rows are made of. `text`, `image`, `keys` and `badge` name a field of the row, sizes and
// colours name those of the layout and the theme. See devdocs/design-core.md.
const ICON = { image: "icon", size: "iconSize", gap: 10 }
const LABEL = { text: "label", size: "labelSize", weight: "labelWeight", matched: true }
const DESCRIPTION = { text: "description", size: "descriptionSize", color: "dim" }
const KEYS = { keys: "keys" }
const ACCESSORY = { text: "accessory", size: "descriptionSize", color: "dim" }
const SECTION = { text: "section", when: "starts", size: "sectionSize", color: "accent" }
const HOVER = { when: "hovered", fill: "hover", radius: "rowRadius" }
const SELECTION = { when: "selected", fill: "selection", radius: "rowRadius" }

const DIVIDER = { when: "divides", line: "line" }

const BASE = {
    // The part of the screen's height that is above the panel.
    top: 0.2,
    width: 680, margin: 48, radius: 12, borderWidth: 1, shadow: 26, shadowDrop: 9, inset: 8,
    headerHeight: 28, logoSize: 16, titleSize: 13, fieldHeight: 54, fieldSize: 18, fieldPadding: 20, fieldRadius: 3,
    // Below the rows. The panel then grows upwards, and the field stays where it is.
    fieldAtEnd: false,
    listHeight: 400, listPadding: 6, rowHeight: 40, rowRadius: 8, rowPadding: 10,
    // The rows side by side. More than one makes a grid of tiles.
    columns: 1,
    headingHeight: 28, sectionSize: 11,
    iconSize: 20, labelSize: 14, labelWeight: "medium", descriptionSize: 12.5, footerHeight: 40,
    textDesign: "default",
    // Objects: a short text in a box. A colour is one of the theme by its name, or a value.
    keycap: { size: 11, height: 18, gap: 3, padding: 5, radius: 4, color: "text", fill: "keycap", border: null, borderWidth: 1 },
    badge: { size: 10.5, height: 16, padding: 7, radius: 8, color: "accent", fill: "chip", border: null, borderWidth: 1 },
    // In front of each row that is `checked` or not.
    checkbox: { size: 18, radius: 4, gap: 12 },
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
    // The menu of actions: what differs from the panel it is in.
    menu: {
        // Its place in the panel, and how far it is moved from there: 20 points of it are over the right
        // edge of the panel. The inset comes on top, since it begins inside.
        place: "row", shift: { x: 28, y: 0 },
        width: 300, radius: 10, shadow: 18, shadowDrop: 6, inset: 5, columns: 1,
        headerHeight: 0, fieldHeight: 0, footerHeight: 0, headingHeight: 0,
        listHeight: 270, listPadding: 5, rowHeight: 32, rowRadius: 6, rowPadding: 9, iconSize: 16, labelSize: 13,
        layers: ["panel", "headings", "rows", "scrollbar"],
        row: {
            behind: [HOVER, SELECTION, DIVIDER],
            slots: [{ ...ICON, when: (row) => Boolean(row.icon) }, { lines: [[LABEL]] }, { ...KEYS, gap: 10 }],
        },
        // A chooser that is opened over another one looks like the menu, and has a search field.
        over: {
            fieldAtEnd: true, fieldHeight: 38, fieldSize: 13, fieldPadding: 14,
            layers: ["panel", "chips", "placeholder", "hint", "divider", "empty", "headings", "rows", "scrollbar"],
        },
    },
}

/** @type {Record<string, any>} */
const layouts = {
    // The base, with a stronger outline.
    standard: { borderWidth: 1.5 },
    // The least there is: a panel, a label for each row and the highlight.
    plain: {
        headerHeight: 0, footerHeight: 0, headingHeight: 0,
        layers: ["panel", "placeholder", "empty", "rows", "scrollbar"],
        row: { behind: [SELECTION], slots: [{ lines: [[{ ...LABEL, matched: false }]] }] },
    },
    // A large field, rows of two lines, no headings.
    spacious: {
        width: 620, radius: 14, inset: 10, fieldHeight: 66, fieldSize: 28, fieldPadding: 20,
        listHeight: 448, listPadding: 8, rowHeight: 48, rowRadius: 8, rowPadding: 10,
        iconSize: 32, labelSize: 16, labelWeight: "regular", descriptionSize: 11, headerHeight: 0, footerHeight: 0, headingHeight: 0,
        keycap: { size: 14, height: 18, gap: 1, padding: 0, color: "dim", fill: null },
        layers: ["panel", "fieldSlots", "chips", "placeholder", "hint", "empty", "rows", "scrollbar"],
        row: { slots: [{ ...ICON, gap: 12 }, { lines: [[{ ...LABEL, matched: false }], [DESCRIPTION]] }, { first: [KEYS, ACCESSORY], gap: 10 }] },
        menu: {
            shift: { x: 30 },
            keycap: { size: 11, padding: 5, fill: "keycap", color: "text" },
            row: { slots: [{ ...ICON, when: (row) => Boolean(row.icon) }, { lines: [[{ ...LABEL, matched: false }]] }, { ...KEYS, gap: 10 }] },
        },
    },
    // Rows of two lines, a large icon, no header and no footer.
    large: {
        radius: 22, fieldHeight: 61, fieldSize: 24, fieldPadding: 22, listHeight: 420, listPadding: 8,
        rowHeight: 52, rowRadius: 12, iconSize: 32, headerHeight: 0, footerHeight: 0,
        layers: ["panel", "fieldSlots", "chips", "placeholder", "hint", "divider", "empty", "headings", "rows", "scrollbar"],
        row: { slots: [{ ...ICON, gap: 12 }, { lines: [[LABEL], [DESCRIPTION]] }, { first: [KEYS, ACCESSORY], gap: 10 }] },
    },
    // Small rows with lines between the sections, and a frame around the search field.
    compact: {
        width: 600, radius: 8, inset: 6, fieldHeight: 38, fieldSize: 13, fieldPadding: 14,
        listHeight: 440, listPadding: 4, rowHeight: 24, rowRadius: 3, rowPadding: 8,
        headingHeight: 0, titleSize: 12, labelSize: 13, labelWeight: "regular", descriptionSize: 12, footerHeight: 30,
        checkbox: { size: 14, radius: 3, gap: 8 },
        menu: { shift: { x: 26 }, width: 260, radius: 6, rowHeight: 24, rowRadius: 3, listPadding: 4, over: { fieldHeight: 30, fieldPadding: 12 } },
        layers: [
            "panel", "header", "fieldBox", "fieldSlots", "chips", "placeholder", "hint", "empty",
            "rows", "scrollbar", "footer",
        ],
        row: {
            behind: [HOVER, SELECTION, DIVIDER],
            slots: [{ lines: [[LABEL, { ...DESCRIPTION, gap: 8 }]] }, { first: [SECTION, KEYS, ACCESSORY], gap: 10 }],
        },
    },
    // Tiles side by side, each with a large icon and the label below it.
    grid: {
        columns: 6, listHeight: 440, rowHeight: 112, rowPadding: 6, rowRadius: 10, iconSize: 64, labelSize: 12,
        layers: [
            "panel", "header", "fieldSlots", "chips", "placeholder", "hint", "divider", "empty",
            "headings", "rows", "picked", "scrollbar", "footer",
        ],
        row: { slots: [{ lines: [[{ image: "icon", size: "iconSize", when: (row) => Boolean(row.icon) }], [LABEL]], align: "center" }] },
    },
}

module.exports = { BASE, layouts }
