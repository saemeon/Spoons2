// A look: a layout and a theme put together, for one appearance. This is what the panel is drawn from.

"use strict"

const { layoutsOf, merge } = require("./drawing/looks.js")
const { colorsOf } = require("./drawing/theming.js")
const { BASE: GREY } = require("./drawing/themes.js")
const { checkRow, checkSlots } = require("./rowcheck.js")
const { BASE, layouts } = require("./layouts.js")

// Colours of texts and lines. The others are areas, and can be a list for a gradient.
const PLAIN = ["border", "shadow", "text", "dim", "hint", "accent", "match"]
// Settings that are objects. One that is given changes only what it names.
const OBJECTS = ["keycap", "badge", "button", "row", "header", "footer", "field", "shift", "over"]
const PLACES = ["corner", "row"]
const DESIGNS = ["default", "monospaced", "rounded", "serif"]

function checkObject(look, name) {
    for (const [key, value] of Object.entries(BASE[name])) {
        const given = look[name][key]
        if (key === "slots") continue
        if (key === "size" && typeof given === "string" && typeof look[given] === "number") continue
        if (typeof value === "boolean") {
            if (typeof given !== "boolean") throw new Error(`RichChooser: "${name}.${key}" of a layout must be true or false`)
        } else if (typeof value === "number" || key === "size") {
            if (!(given >= 0)) throw new Error(`RichChooser: "${name}.${key}" of a layout must be 0 or more`)
        } else if (typeof given !== "string" && !(given === null && key !== "color")) {
            throw new Error(`RichChooser: "${name}.${key}" of a layout must be a colour, or the name of one${key === "color" ? "" : ", or null for none"}`)
        }
    }
}

/** Throws when a size or a colour has the wrong type. Names of your own are fine. */
function check(look) {
    for (const [name, value] of Object.entries(BASE)) {
        if (["layers", "row", "menu"].includes(name)) continue
        const given = look[name]
        // A weight can be a name or a number.
        if (name !== "labelWeight" && typeof given !== typeof value) throw new Error(`RichChooser: "${name}" of a layout must be a ${typeof value}`)
        if (typeof given === "number" && !(given >= 0)) throw new Error(`RichChooser: "${name}" of a layout must be 0 or more`)
    }
    checkObject(look, "keycap")
    checkObject(look, "badge")
    checkObject(look, "button")
    checkObject(look, "footer")
    for (const name of Object.keys(GREY.colors.dark)) {
        const color = look.colors[name]
        if (Array.isArray(color) && color.length > 1 && color.every((one) => typeof one === "string") && !PLAIN.includes(name)) continue
        if (typeof color !== "string") throw new Error(`RichChooser: the colour "${name}" of a theme must be a text such as "#FFFFFF"${PLAIN.includes(name) ? "" : ", or a list of two or more"}`)
    }
    if (!DESIGNS.includes(look.textDesign)) throw new Error(`RichChooser: "textDesign" of a layout must be one of: ${DESIGNS.join(", ")}`)
    if (look.top >= 1) throw new Error('RichChooser: "top" of a layout must be less than 1, as a part of the screen')
    if (!(look.rowHeight > 0)) throw new Error('RichChooser: "rowHeight" of a layout must be more than 0')
    if (!Number.isInteger(look.columns) || look.columns < 1) throw new Error('RichChooser: "columns" of a layout must be a whole number, 1 or more')
    if (!Array.isArray(look.layers)) throw new Error('RichChooser: "layers" of a layout must be a list')
    checkRow(look)
    checkSlots(look.header.slots, look, "header")
    checkSlots(look.footer.slots, look, "footer")
    checkSlots(look.field.slots, look, "field")
}

function checkPlace({ place, shift }) {
    if (!PLACES.includes(place)) throw new Error(`RichChooser: "menu.place" of a layout must be one of: ${PLACES.join(", ")}`)
    if (!Number.isFinite(shift?.x) || !Number.isFinite(shift.y)) throw new Error('RichChooser: "menu.shift" of a layout must be { x, y }, in points')
}

/**
 * Puts a layout and a theme together. What they leave open comes from the bases of both.
 * @param {{ layout?: any, theme?: any, layers?: any[] }} options Each a name, or an object that can name another in `extends`; and layers put on top
 * @param {"light" | "dark"} appearance
 * @param {{ extensions: () => string[], read: (path: string) => string | null }} [files] Where the themes for VS Code are
 * @returns {any}
 */
function resolve({ layout, theme, layers }, appearance, files) {
    const sizes = [BASE, ...layoutsOf(layout ?? "standard", layouts, "RichChooser")]
    const { colors, menu: menuColors } = colorsOf(theme ?? "Amber", appearance, "RichChooser", files)
    const look = merge([...sizes, { colors }], appearance, OBJECTS)
    // The menu has all sizes and colours of the panel but for its own.
    look.menu = merge([{ ...look, menu: undefined }, ...sizes.map(({ menu }) => menu ?? {}), { colors: menuColors }], appearance, OBJECTS)
    check(look)
    check(look.menu)
    checkPlace(look.menu)
    look.layers = [...look.layers, ...layers ?? []]
    look.menu.over = { ...look.menu.over, layers: [...look.menu.over.layers, ...layers ?? []] }
    check(overOf(look))
    return look
}

/** The look of a chooser that is opened over another one: the menu's, with a search field. */
const overOf = ({ menu }) => ({ ...menu, ...menu.over })

module.exports = { resolve, overOf }
