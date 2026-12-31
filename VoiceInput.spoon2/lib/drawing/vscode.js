// A copy. Change drawing/vscode.js and run `npm run drawing`.
// Makes a theme from one for VS Code: finds it by its name, reads its file with those it includes, and
// takes the colours of the lists. Pure: it is given the functions that read files.

"use strict"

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
// Near to the defaults of VS Code, for what a theme leaves open.
/** @type {Record<string, Record<string, string>>} */
const DEFAULTS = {
    dark: { background: "#222226", text: "#CCCCCC", match: "#4DAAFC", selection: "#04395E", shadow: "#00000066" },
    light: { background: "#F8F8F8", text: "#1D1D1F", match: "#0066BF", selection: "#D6EBFF", shadow: "#00000066" },
}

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
    try { return JSON.parse(plain) } catch { throw new Error(`${path} is not a theme in JSON`) }
}

/** A path in a file is from the folder of that file. */
const join = (folder, path) => `${folder}/${path.replace(/^\.\//, "")}`
const folderOf = (path) => path.slice(0, path.lastIndexOf("/"))

/** The colours of a theme file, over those of the file that it includes. */
function readColors(path, read, seen = []) {
    if (seen.includes(path)) throw new Error(`the theme ${path} includes itself`)
    const text = read(path)
    if (text === null) throw new Error(`the theme ${path} cannot be read`)
    const theme = parse(text, path)
    const below = theme.include ? readColors(join(folderOf(path), theme.include), read, [...seen, path]) : { colors: {}, type: undefined }
    const own = Object.fromEntries(Object.entries(theme.colors ?? {}).filter(([, color]) => isColor(color)).map(([name, color]) => [name, long(color)]))
    return { colors: { ...below.colors, ...own }, type: theme.type ?? below.type }
}

/** The themes that one extension brings. A name can be in a file for translations. */
function themesIn(folder, read) {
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
}

/** The themes that the extensions bring: `{ names, path, type }`. One with a broken file is left out, so that the others stay. */
function listThemes({ extensions, read }) {
    return extensions().flatMap((folder) => {
        try { return themesIn(folder, read) } catch { return [] }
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
    return all.findLast(({ names }) => names.some((name) => name.toLowerCase() === theme.toLowerCase()))
}

// --- The colours

/** The colours for the panel and for its menu. What the theme leaves open is mixed, or a default. */
function colorsFrom(theme, type) {
    const rest = DEFAULTS[type]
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
    const selection = pick("quickInputList.focusBackground", "list.activeSelectionBackground", "list.focusBackground") ?? rest.selection
    const colors = {
        ...forGround(background, selection), text, dim, border,
        field: over(pick("input.background") ?? background, background),
        hint: over(pick("input.placeholderForeground") ?? mix(text, background, 0.5), background),
        accent: readable([pick("pickerGroup.foreground"), highlight, text], background),
        match: readable([highlight, text], background),
        line: pick("pickerGroup.border") ?? mix(text, background, 0.2),
        hover: pick("list.hoverBackground") ?? `${text}14`,
        // Themes can have the same colour for hovering and for the highlight, which tiles have to differ from.
        tile: `${text}0F`, keycap: `${text}24`, chip: `${over(highlight, background)}40`,
        scrollbar: pick("scrollbarSlider.background") ?? `${text}40`,
        shadow: rest.shadow,
    }
    const menu = { ...forGround(over(pick("menu.background") ?? background, background), selection), border: pick("menu.border") ?? border }
    return { colors, menu: { colors: menu } }
}

/** @type {WeakMap<object, Map<string, Record<string, any>>>} Each theme by its name, as it takes time to read the files */
const known = new WeakMap()

/**
 * Reads a theme, once. It has one set of colours, for dark and for light.
 * @param {string} name The name of a theme, or the path of its file
 * @param {{ extensions: () => string[], read: (path: string) => string | null }} files
 * @returns {Record<string, any> | null} A theme as in themes.js, or null when there is none of that name
 */
function readTheme(name, files) {
    const themes = known.get(files) ?? new Map()
    known.set(files, themes)
    if (themes.has(name)) return themes.get(name)
    const found = find(name, files)
    if (!found) return null
    const { colors, type: said } = readColors(found.path, files.read)
    const ground = colors["editor.background"]
    const type = found.type ?? (said === "light" || said === "dark" ? said : ground && light(ground) > 0.4 ? "light" : "dark")
    const theme = colorsFrom(colors, type)
    themes.set(name, theme)
    return theme
}

module.exports = { readTheme, themeNames, contrast }
