// Makes a look from a theme for VS Code: finds it by its name, reads its file with those it includes, and
// takes the colours of the lists. Pure: it is given the functions that read files.

"use strict"

const { resolve } = require("./looks.js")

// --- Colours. Those of a theme are #RGB, #RGBA, #RRGGBB or #RRGGBBAA.

const isColor = (value) => typeof value === "string" && /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value)
const long = (color) => (color.length < 6 ? color.replace(/[^#]/g, "$&$&") : color).toUpperCase()
const channels = (color) => [1, 3, 5, 7].map((at) => at < color.length ? parseInt(color.slice(at, at + 2), 16) : 255)
const hex = (values) => `#${values.map((value) => Math.round(value).toString(16).padStart(2, "0")).join("")}`.toUpperCase()

/** What is seen of a colour that lets some of the ground through. */
function over(color, ground) {
    const [r, g, b, a] = channels(color)
    const below = channels(ground)
    return hex([r, g, b].map((value, n) => (value * a + below[n] * (255 - a)) / 255))
}
const mix = (color, ground, part) => over(color.slice(0, 7) + hex([part * 255]).slice(1), ground)

const light = (color) => channels(color).slice(0, 3).map((value) => value / 255)
    .map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
    .reduce((sum, value, n) => sum + value * [0.2126, 0.7152, 0.0722][n], 0)
/** The contrast of WCAG, from 1 to 21. */
const contrast = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05)

// Below this a text can hardly be read. Many themes have less than the 4.5 of WCAG on purpose.
const READABLE = 3
// The look whose colours are nearest to the defaults of VS Code.
const DEFAULTS = "compact"

/** The first of the colours that can be read on the ground, or else the one that is read best. */
function readable(colors, ground) {
    const seen = colors.filter(Boolean).map((color) => over(color, ground))
    return seen.find((color) => contrast(color, ground) >= READABLE) ?? seen.sort((a, b) => contrast(b, ground) - contrast(a, ground))[0]
}

// --- The file

/** Reads JSON with comments and commas at the end, as VS Code does. */
function parse(text, path) {
    const plain = text.replace(/^\uFEFF/, "")
        .replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (_, string) => string ?? "")
        .replace(/("(?:\\.|[^"\\])*")|,(?=\s*[}\]])/g, (_, string) => string ?? "")
    try { return JSON.parse(plain) } catch { throw new Error(`RichChooser: ${path} is not a theme in JSON`) }
}

/** A path in a file is from the folder of that file. */
const join = (folder, path) => `${folder}/${path.replace(/^\.\//, "")}`
const folderOf = (path) => path.slice(0, path.lastIndexOf("/"))

/** The colours of a theme file, over those of the file that it includes. */
function readColors(path, read, seen = []) {
    if (seen.includes(path)) throw new Error(`RichChooser: the theme ${path} includes itself`)
    const text = read(path)
    if (text === null) throw new Error(`RichChooser: the theme ${path} cannot be read`)
    const theme = parse(text, path)
    const below = theme.include ? readColors(join(folderOf(path), theme.include), read, [...seen, path]) : { colors: {}, type: undefined }
    const own = Object.fromEntries(Object.entries(theme.colors ?? {}).filter(([, color]) => isColor(color)).map(([name, color]) => [name, long(color)]))
    return { colors: { ...below.colors, ...own }, type: theme.type ?? below.type }
}

/** The themes that the extensions bring: `{ names, path, type }`. A name can be in a file for translations. */
function listThemes({ extensions, read }) {
    return extensions().flatMap((folder) => {
        const text = read(`${folder}/package.json`)
        if (!text?.includes('"themes"')) return []
        let words
        const translated = (label) => {
            const key = /^%(.+)%$/.exec(label ?? "")?.[1]
            if (!key) return label
            words ??= parse(read(`${folder}/package.nls.json`) ?? "{}", folder)
            return words[key]?.message ?? words[key]
        }
        return (parse(text, folder).contributes?.themes ?? []).map(({ id, label, uiTheme, path }) => ({
            names: [id, translated(label)].filter((name) => typeof name === "string"),
            path: join(folder, path),
            type: ["vs", "hc-light"].includes(uiTheme) ? "light" : "dark",
        }))
    })
}

/** The themes by the name that VS Code shows, in the order of the alphabet. */
function themeNames(files) {
    const all = new Map(listThemes(files).map(({ names, type }) => [names.at(-1), type]))
    return [...all].map(([name, type]) => ({ name, type })).sort((a, b) => a.name.localeCompare(b.name))
}

function find(theme, files) {
    if (/\.jsonc?$/i.test(theme)) return { path: theme, type: undefined }
    const all = listThemes(files)
    // The last one: extensions of the person come after those of VS Code, and newer versions after older ones.
    const found = all.findLast(({ names }) => names.some((name) => name.toLowerCase() === theme.toLowerCase()))
    if (found) return found
    throw new Error(`RichChooser: there is no theme "${theme}". Give the path of its file, or one of: ${themeNames(files).map(({ name }) => name).join(", ") || "none, since VS Code was not found"}`)
}

// --- The look

/** The colours of a look, for the panel and for its menu. What the theme leaves open is mixed, or a default. */
function colorsFrom(theme, type) {
    const rest = resolve(DEFAULTS, type).colors
    const pick = (...names) => names.map((name) => theme[name]).find(Boolean)
    const background = over(pick("quickInput.background", "editorWidget.background", "editor.background") ?? rest.background, type === "light" ? "#FFFFFF" : "#000000")
    const text = over(pick("quickInput.foreground", "foreground", "editor.foreground") ?? rest.text, background)
    const dim = readable([pick("descriptionForeground"), mix(text, background, 0.7), text], background)
    const highlight = pick("list.highlightForeground", "textLink.foreground") ?? rest.match
    const border = pick("contrastBorder", "widget.border", "pickerGroup.border") ?? mix(text, background, 0.25)

    const forGround = (ground, selection) => {
        const seen = over(selection, ground)
        const selectedText = readable([pick("quickInputList.focusForeground"), pick("list.activeSelectionForeground"), text, "#FFFFFF", "#000000"], seen)
        return {
            background: ground, selection, selectedText,
            selectedDim: readable([dim, mix(selectedText, seen, 0.8), selectedText], seen),
            selectedMatch: readable([pick("quickInputList.focusHighlightForeground", "list.focusHighlightForeground"), highlight, selectedText], seen),
        }
    }
    const selection = pick("quickInputList.focusBackground", "list.activeSelectionBackground", "list.focusBackground") ?? long(rest.selection)
    const colors = {
        ...forGround(background, selection), text, dim, border,
        field: over(pick("input.background") ?? background, background),
        hint: over(pick("input.placeholderForeground") ?? mix(text, background, 0.5), background),
        accent: readable([pick("pickerGroup.foreground"), highlight, text], background),
        match: readable([highlight, text], background),
        line: pick("pickerGroup.border") ?? mix(text, background, 0.2),
        hover: pick("list.hoverBackground") ?? `${text}14`,
        keycap: `${text}24`, chip: `${over(highlight, background)}40`,
        scrollbar: pick("scrollbarSlider.background") ?? `${text}40`,
        shadow: rest.shadow,
    }
    return { colors, menu: forGround(over(pick("menu.background") ?? background, background), selection), border: pick("menu.border") ?? border }
}

/**
 * Makes a look from a theme.
 * @param {string | { dark: string, light: string }} theme The name of a theme or the path of its file; or two, for dark and light
 * @param {string | Record<string, any>} look What has the sizes and the parts
 * @param {{ extensions: () => string[], read: (path: string) => string | null }} files
 * @returns {Record<string, any>}
 */
function lookFromTheme(theme, look, files) {
    /** @param {string} name */
    const made = (name) => {
        const { path, type } = find(name, files)
        const { colors, type: said } = readColors(path, files.read)
        const ground = colors["editor.background"]
        const kind = type ?? (said === "light" || said === "dark" ? said : ground && light(ground) > 0.4 ? "light" : "dark")
        const { colors: own, menu, border } = colorsFrom(colors, kind)
        return { colors: own, menu: { ...menu, border } }
    }
    if (typeof theme === "string") {
        const { colors, menu } = made(theme)
        return { extends: look, colors, menu: { colors: menu } }
    }
    if (typeof theme?.dark !== "string" || typeof theme.light !== "string") throw new Error("RichChooser: a theme is a name or a path, or { dark, light } with one for each")
    const [dark, bright] = [made(theme.dark), made(theme.light)]
    return { extends: look, colors: { dark: dark.colors, light: bright.colors }, menu: { colors: { dark: dark.menu, light: bright.menu } } }
}

module.exports = { lookFromTheme, themeNames, contrast }
