// Every element with its name, as one object, for `demo()`. Pure.

"use strict"

const { bar } = require("./bar.js")
const { framed, text, icon, keycap, FAINT, row, column } = require("./drawing/elements.js")

const COLORS = {
    light: { panel: "#F6F6F6", edge: "#00000026", text: "#1D1D1F", dim: "#1D1D1F99", key: "#0000001A", accent: "#0A66D8" },
    dark: { panel: "#242426", edge: "#FFFFFF33", text: "#F5F5F7", dim: "#F5F5F799", key: "#FFFFFF26", accent: "#4DA3FF" },
}
const GRADIENT = ["#FF9500", "#FF2D55"]
const WIDTH = 330
const NAMES = 62     // the room for the names
const LEAST = 30     // the height of an entry
const GAP = 12

/** Boxes of three sizes, to show how a row and a column place them. */
const tiles = (colors) => [[28, 10], [18, 18], [38, 14]].map(([w, h]) => framed({ w, h }, { fill: colors.accent, radius: 3 }))

/** An object of one's own: an outline, a box and a text. */
const sign = (colors) => ({
    w: 80, h: 34,
    layers: [
        { outline: [[36, 20], [44, 20], [42, 34], [38, 34]], fill: colors.dim },
        { box: { x: 0, y: 0, w: 80, h: 22 }, radius: 4, fill: colors.accent },
        { text: "Your own", frame: { x: 0, y: 0, w: 80, h: 22 }, size: 12, color: colors.panel },
    ],
})

/**
 * @param {"light" | "dark"} appearance
 * @param {{ width: (text: string, font: object) => number, image: any }} from How to measure a text, and an image to show
 * @returns {import("./drawing/objects.js").Thing}
 */
function gallery(appearance, { width, image }) {
    const colors = COLORS[appearance]
    const key = { size: 13, height: 24, padding: 7, radius: 5, color: colors.text }
    const words = { size: 14, color: colors.text }
    const picture = { w: 30, h: 30 }
    const level = { fill: colors.accent, track: colors.key }
    /** @type {[string, import("./drawing/objects.js").Thing[]][]} */
    const entries = [
        ["text", [text("As wide as it needs", words, width), text("or cut off at an end", { ...words, w: 90, color: colors.dim }, width)]],
        ["icon", image ? [icon(image, picture), icon(image, picture, FAINT)] : []],
        ["keycap", [
            keycap("⌘", { ...key, fill: colors.key }, width),
            keycap("K", { ...key, fill: colors.key }, width),
            keycap("Return", { ...key, border: colors.dim }, width),
            keycap("New", { ...key, radius: 12, fill: colors.accent, color: colors.panel }, width),
        ]],
        ["bar", [bar(0.6, { w: 120, h: 8 }, level), bar(0.25, { w: 70, h: 14 }, { ...level, radius: 3, fill: GRADIENT })]],
        ["framed", [
            framed({ w: 40, h: 28 }, { fill: GRADIENT, radius: 14 }),
            framed({ w: 40, h: 28 }, { fill: colors.panel, radius: 6, border: colors.accent, borderWidth: 2, shadow: { blur: 8, color: "#00000080", x: 0, y: 3 } }),
            framed(text("around", words, width), { fill: colors.key, radius: 6, padding: { x: 10, y: 6 } }),
        ]],
        ["row", [row(tiles(colors), { gap: 4 }), row(tiles(colors), { gap: 4, align: "end" })]],
        ["column", [column(tiles(colors), { gap: 4 }), column(tiles(colors), { gap: 4, align: "center" })]],
        ["your own", [sign(colors)]],
    ]
    const title = text(`CanvasElements, ${appearance}`, { size: 15, color: colors.text, font: { textWeight: "semibold" } }, width)
    const all = column([title, ...entries.map(([name, things]) =>
        row([text(name, { size: 13, w: NAMES, height: LEAST, color: colors.dim }), ...things], { gap: GAP }))], { gap: 14 })
    // Both appearances have the same width, whatever is in them.
    const wide = { ...all, w: WIDTH }
    return { ...framed(wide, { fill: colors.panel, radius: 14, border: colors.edge, padding: 20 }), shadow: { blur: 30, color: "#00000066", x: 0, y: 10 } }
}

module.exports = { gallery }
