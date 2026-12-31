// The panel, and the lines above the tiles.

"use strict"

const { fill, text } = require("./shapes.js")

const BLACK = { red: 0, green: 0, blue: 0, alpha: 0.4 }

function panel({ places, look }) {
    return [{
        ...fill(places.panel, look.colors.background, look.radius),
        action: "strokeAndFill",
        strokeColor: look.colors.border,
        strokeWidth: 1,
        withShadow: true,
        shadow: { blurRadius: look.shadow, color: BLACK, offset: { x: 0, y: look.shadow / 3 } },
    }]
}

const title = ({ places, state, look }) => places.title ? [text(state.title, places.title, look.titleSize, look.colors.text, { textWeight: "medium" })] : []

const lines = ({ places, look }) => places.lines.map((line) => text(line.text, line.frame, look.titleSize, look.colors.dim))

module.exports = { panel, title, lines }
