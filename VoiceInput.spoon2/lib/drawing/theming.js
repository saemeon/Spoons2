// A copy. Change drawing/theming.js and run `npm run drawing`.
// Finds a theme, by its name or as an object, and gives its colours. Pure: it is given the functions that read files.

"use strict"

const { chain, merge } = require("./looks.js")
const { BASE, themes } = require("./themes.js")
const vscode = require("./vscode.js")

/** @typedef {{ extensions: () => string[], read: (path: string) => string | null }} Files Where the themes for VS Code are */

/** @type {Files} */
const NONE = { extensions: () => [], read: () => null }

/**
 * The themes of our own first, then those of VS Code.
 * @param {Files} files
 * @returns {{ name: string, type: "both" | "dark" | "light" }[]}
 */
function themeNames(files) {
    return [...Object.keys(themes).map((name) => ({ name, type: /** @type {const} */ ("both") })), ...vscode.themeNames(files)]
}

function named(name, files) {
    const own = Object.keys(themes).find((one) => one.toLowerCase() === name.toLowerCase())
    const one = own ? themes[own] : vscode.readTheme(name, files)
    if (!one) throw new Error(`there is no theme "${name}". Give the path of its file, or one of: ${themeNames(files).map((theme) => theme.name).join(", ")}`)
    return one
}

function find(theme, appearance, files) {
    if (typeof theme === "string") return named(theme, files)
    if (theme?.dark || theme?.light) {
        if (!theme.dark || !theme.light) throw new Error("a theme for one appearance needs one for the other too: { dark, light }")
        return { extends: theme[appearance] }
    }
    const wrong = Object.keys(theme ?? {}).find((name) => !["extends", "colors", "menu"].includes(name)) ?? Object.keys(theme?.menu ?? {}).find((name) => name !== "colors")
    if (!theme || wrong) throw new Error(`a theme has only "extends", "colors" and "menu: { colors }"${wrong ? `, not "${wrong}". Sizes go into the option "layout"` : ""}`)
    return theme
}

/**
 * The colours of a theme for one appearance. What it leaves open is that of the grey base.
 * @param {any} theme A name, the path of a file, `{ dark, light }`, or an object that can name another in `extends`
 * @param {"light" | "dark"} appearance
 * @param {string} spoon The name that stands before a mistake
 * @param {Files} [files]
 * @returns {{ colors: Record<string, any>, menu: Record<string, any> }} All for a panel, and what differs in a menu
 */
function colorsOf(theme, appearance, spoon, files = NONE) {
    try {
        const all = [BASE, ...chain(theme, (one) => find(one, appearance, files), "a theme")]
        const over = (parts) => merge(parts.map((one) => ({ colors: one?.colors })), appearance).colors
        return { colors: over(all), menu: over(all.map(({ menu }) => menu)) }
    } catch (error) {
        if (error instanceof Error) error.message = `${spoon}: ${error.message}`
        throw error
    }
}

module.exports = { colorsOf, themeNames }
