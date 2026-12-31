// The panel and what is always in it.

"use strict"

const { flat } = require("../drawing/objects.js")
const { framed, icon, line } = require("../drawing/elements.js")
const { box, fill } = require("../drawing/shapes.js")
const { hasLogo } = require("../geometry.js")
const { typeface } = require("./texts.js")

function panel({ geometry, look }) {
    const { background, border, shadow } = look.colors
    return flat(framed(geometry.panel, {
        fill: background, radius: look.radius, border, borderWidth: look.borderWidth,
        shadow: { blur: look.shadow, color: shadow, x: 0, y: look.shadowDrop },
    }), geometry.panel)
}

function title({ geometry: { header }, state, look }) {
    return header && state.title ? flat(line(state.title, header, { size: look.labelSize - 1, color: look.colors.text, align: "center", font: typeface(look) }), header) : []
}

/** The logo in the header, above the beginning of the field's text. */
function logo({ geometry: { header }, state, look, image }) {
    const drawn = header && state.logo && !hasLogo(look) ? image(state.logo) : null
    if (!drawn) return []
    const size = look.logoSize
    return flat(icon(drawn, { w: size, h: size }), { x: header.x + look.fieldPadding, y: header.y + (header.h - size) / 2 })
}

/** The line between the field and the list. */
function divider({ geometry: { field, list, message }, look }) {
    return list.h || message ? [fill(box(field.x, field.y + field.h - 1, field.w, 1), look.colors.line)] : []
}

/** The message in place of an empty list. */
function empty({ geometry: { message }, state, look }) {
    return message ? flat(line(state.empty, message, { size: look.labelSize, color: look.colors.dim, align: "center", font: typeface(look) }), message) : []
}

module.exports = { panel, title, logo, divider, empty }
