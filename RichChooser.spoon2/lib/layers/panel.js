// The panel and what is always in it.

"use strict"

const { box, fill, text, typeface } = require("./shapes.js")

function panel({ geometry, look }) {
    return [{
        ...fill(geometry.panel, look.colors.background, look.radius),
        action: "strokeAndFill",
        strokeColor: look.colors.border,
        strokeWidth: look.borderWidth,
        withShadow: true,
        shadow: { blurRadius: look.shadow, color: look.colors.shadow, offset: { x: 0, y: look.shadowDrop } },
    }]
}

function title({ geometry: { header }, state, look }) {
    return header && state.title ? [text(state.title, header, look.labelSize - 1, look.colors.text, { textAlignment: "center", ...typeface(look) })] : []
}

/** The logo in the header, above the beginning of the field's text. */
function logo({ geometry: { header }, state, look, image }) {
    const drawn = header && state.logo ? image(state.logo) : null
    if (!drawn) return []
    const size = look.logoSize
    return [{ type: "image", image: drawn, frame: box(header.x + look.fieldPadding, header.y + (header.h - size) / 2, size, size) }]
}

/** The line between the field and the list. */
function divider({ geometry: { field, list, message }, look }) {
    return list.h || message ? [fill(box(field.x, field.y + field.h - 1, field.w, 1), look.colors.line)] : []
}

/** The message in place of an empty list. */
function empty({ geometry: { message }, state, look }) {
    return message ? [text(state.empty, message, look.labelSize, look.colors.dim, { textAlignment: "center", ...typeface(look) })] : []
}

module.exports = { panel, title, logo, divider, empty }
