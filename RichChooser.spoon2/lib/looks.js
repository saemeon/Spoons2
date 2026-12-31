// A look: a layout and a theme put together, for one appearance. This is what the panel is drawn from.

"use strict"

const { merge } = require("./drawing/looks.js")
const { checkRow, checkSlots } = require("./rowcheck.js")
const { BASE, layouts } = require("./layouts.js")
const { BASE: GREY, themes } = require("./themes.js")
const vscode = require("./vscode.js")

// Colours of texts and lines. The others are areas, and can be a list for a gradient.
const PLAIN = ["border", "shadow", "text", "dim", "hint", "accent", "match"]
// Settings that are objects. One that is given changes only what it names.
const OBJECTS = ["keycap", "badge", "button", "row", "header", "footer", "field", "shift"]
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
 * What a layout or a theme extends, with the one that the others are put over first.
 * @param {any} first
 * @param {(one: any) => Record<string, any>} find Gives the object, and throws when there is none
 * @param {string} kind
 */
function chain(first, find, kind) {
    /** @type {Record<string, any>[]} */
    const found = []
    const seen = []
    for (let next = first; next !== undefined;) {
        if (seen.includes(next)) throw new Error(`RichChooser: a ${kind} extends itself`)
        seen.push(next)
        const one = find(next)
        found.unshift(one)
        next = one.extends
    }
    return found
}

function findLayout(layout) {
    const one = typeof layout === "string" ? layouts[layout] : layout
    if (!one) throw new Error(`RichChooser: there is no layout "${layout}". There are: ${Object.keys(layouts).join(", ")}`)
    if (one.colors || one.menu?.colors) throw new Error('RichChooser: a layout has no "colors". They go into the option "theme"')
    return one
}

/** The themes of our own first, then those of VS Code. */
const themeNames = (files) => [...Object.keys(themes).map((name) => ({ name, type: "both" })), ...vscode.themeNames(files)]

function namedTheme(name, files) {
    const own = Object.keys(themes).find((one) => one.toLowerCase() === name.toLowerCase())
    const one = own ? themes[own] : vscode.readTheme(name, files)
    if (!one) throw new Error(`RichChooser: there is no theme "${name}". Give the path of its file, or one of: ${themeNames(files).map((theme) => theme.name).join(", ")}`)
    return one
}

function findTheme(theme, appearance, files) {
    if (typeof theme === "string") return namedTheme(theme, files)
    if (theme?.dark || theme?.light) {
        if (!theme.dark || !theme.light) throw new Error("RichChooser: a theme for one appearance needs one for the other too: { dark, light }")
        return { extends: theme[appearance] }
    }
    const wrong = Object.keys(theme ?? {}).find((name) => !["extends", "colors", "menu"].includes(name)) ?? Object.keys(theme?.menu ?? {}).find((name) => name !== "colors")
    if (!theme || wrong) throw new Error(`RichChooser: a theme has only "extends", "colors" and "menu: { colors }"${wrong ? `, not "${wrong}". Sizes go into the option "layout"` : ""}`)
    return theme
}

/**
 * Puts a layout and a theme together. What they leave open comes from the bases of both.
 * @param {{ layout?: any, theme?: any, layers?: any[] }} options Each a name, or an object that can name another in `extends`; and layers put on top
 * @param {"light" | "dark"} appearance
 * @param {{ extensions: () => string[], read: (path: string) => string | null }} [files] Where the themes for VS Code are
 * @returns {any}
 */
function resolve({ layout, theme, layers }, appearance, files = { extensions: () => [], read: () => null }) {
    const sizes = [BASE, ...chain(layout ?? "standard", findLayout, "layout")]
    const paints = [GREY, ...chain(theme ?? "Amber", (one) => findTheme(one, appearance, files), "theme")]
    const colorsOf = (all) => ({ colors: merge(all.map((one) => ({ colors: one?.colors })), appearance).colors })
    const look = merge([...sizes, colorsOf(paints)], appearance, OBJECTS)
    // The menu has all sizes and colours of the panel but for its own.
    look.menu = merge([{ ...look, menu: undefined }, ...sizes.map(({ menu }) => menu ?? {}), colorsOf(paints.map(({ menu }) => menu))], appearance, OBJECTS)
    check(look)
    check(look.menu)
    checkPlace(look.menu)
    look.layers = [...look.layers, ...layers ?? []]
    return look
}

module.exports = { resolve, themeNames }
