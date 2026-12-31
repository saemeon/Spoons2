// Every element with its name, as one object, for `demo()`. Pure.

"use strict"

const { framed, line, icon, keycap, FAINT } = require("./drawing/elements.js")

const COLORS = {
    light: { panel: "#F6F6F6", edge: "#00000026", text: "#1D1D1F", dim: "#1D1D1F99", key: "#0000001A", accent: "#0A66D8" },
    dark: { panel: "#242426", edge: "#FFFFFF33", text: "#F5F5F7", dim: "#F5F5F799", key: "#FFFFFF26", accent: "#4DA3FF" },
}
const GRADIENT = ["#FF9500", "#FF2D55"]
const WIDTH = 360
const INSET = 20
const NAMES = 90     // the room for the names
const ROW = 46
const TOP = 50
const GAP = 12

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
    /** @type {[string, import("./drawing/objects.js").Thing[]][]} */
    const rows = [
        ["framed", [
            framed({ w: 60, h: 28 }, { fill: colors.key, radius: 6 }),
            framed({ w: 60, h: 28 }, { fill: colors.panel, radius: 6, border: colors.accent, borderWidth: 2, shadow: { blur: 8, color: "#00000080", x: 0, y: 3 } }),
            framed({ w: 60, h: 28 }, { fill: GRADIENT, radius: 14 }),
        ]],
        ["line", [
            line("A line of text", { w: 100, h: 28 }, { size: 14, color: colors.text }),
            line("cut off where it ends", { w: 100, h: 28 }, { size: 14, color: colors.dim, font: { textWeight: "semibold" } }),
        ]],
        ["icon", image ? [icon(image, { w: 30, h: 30 }), icon(image, { w: 30, h: 30 }, FAINT)] : []],
        ["keycap", [
            keycap("⌘", { ...key, fill: colors.key }, width),
            keycap("K", { ...key, fill: colors.key }, width),
            keycap("Return", { ...key, border: colors.dim }, width),
            keycap("New", { ...key, radius: 12, fill: colors.accent, color: colors.panel }, width),
        ]],
        ["your own", [sign(colors)]],
    ]
    const size = { w: WIDTH, h: TOP + rows.length * ROW + INSET / 2 }
    const title = line(`CanvasElements, ${appearance}`, { w: WIDTH - 2 * INSET, h: 20 }, { size: 15, color: colors.text, font: { textWeight: "semibold" } })

    const layers = [{ object: framed(size, { fill: colors.panel, radius: 14, border: colors.edge }), x: 0, y: 0 }, { object: title, x: INSET, y: 18 }]
    for (const [index, [name, things]] of rows.entries()) {
        const top = TOP + index * ROW
        layers.push({ object: line(name, { w: NAMES, h: ROW }, { size: 13, color: colors.dim }), x: INSET, y: top })
        let x = INSET + NAMES
        for (const thing of things) {
            layers.push({ object: thing, x, y: top + (ROW - thing.h) / 2 })
            x += thing.w + GAP
        }
    }
    return { ...size, layers, shadow: { blur: 30, color: "#00000066", x: 0, y: 10 } }
}

module.exports = { gallery }
