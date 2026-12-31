// The panel, and the lines above the tiles.

"use strict"

const { flat } = require("../drawing/objects.js")
const { framed, text } = require("../drawing/elements.js")

const BLACK = { red: 0, green: 0, blue: 0, alpha: 0.4 }

function panel({ places, look }) {
    return flat(framed(places.panel, {
        fill: look.colors.background, radius: look.radius, border: look.colors.border, borderWidth: look.borderWidth,
        shadow: { blur: look.shadow, color: BLACK, x: 0, y: look.shadow / 3 },
    }), places.panel)
}

const title = ({ places, state, look }) => places.title
    ? flat(text(state.title, { w: places.title.w, height: places.title.h, size: look.titleSize, color: look.colors.text, font: { textWeight: "medium" } }), places.title)
    : []

const lines = ({ places, look }) => places.lines.flatMap(({ text: value, frame }) =>
    flat(text(value, { w: frame.w, height: frame.h, size: look.titleSize, color: look.colors.dim }), frame))

module.exports = { panel, title, lines }
