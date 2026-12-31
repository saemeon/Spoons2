// The panel and what is always in it.

"use strict"

const { box, fill, text } = require("./shapes.js")

const BLACK = { red: 0, green: 0, blue: 0, alpha: 0.4 }

function panel({ geometry, look }) {
    return [{
        ...fill(geometry.panel, look.colors.background, look.radius),
        action: "strokeAndFill",
        strokeColor: look.colors.border,
        strokeWidth: 1,
        withShadow: true,
        shadow: { blurRadius: look.shadow, color: BLACK, offset: { x: 0, y: look.shadow / 3 } },
    }]
}

function title({ geometry: { header }, state, look }) {
    return header ? [text(state.title, header, look.labelSize - 1, look.colors.text, { textAlignment: "center" })] : []
}

/** The line between the field and the list. */
function divider({ geometry: { field, list, message }, look }) {
    return list.h || message ? [fill(box(field.x, field.y + field.h - 1, field.w, 1), look.colors.line)] : []
}

/** The message in place of an empty list. */
function empty({ geometry: { message }, state, look }) {
    return message ? [text(state.empty, message, look.labelSize, look.colors.dim, { textAlignment: "center" })] : []
}

module.exports = { panel, title, divider, empty }
