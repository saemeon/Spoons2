// The panel and what is always in it.

"use strict"

const { flat } = require("../drawing/objects.js")
const { framed, text } = require("../drawing/elements.js")
const { box, fill } = require("../drawing/shapes.js")
const { drawSlots, edges } = require("./slots.js")
const { typeface } = require("./texts.js")

function panel({ geometry, look }) {
    const { background, border, shadow } = look.colors
    return flat(framed(geometry.panel, {
        fill: background, radius: look.radius, border, borderWidth: look.borderWidth,
        shadow: { blur: look.shadow, color: shadow, x: 0, y: look.shadowDrop },
    }), geometry.panel)
}

/** The logo and the title. The logo is above the beginning of the field's text. */
function header(context) {
    const { geometry: { header: frame }, state, look } = context
    if (!frame) return []
    const { slots } = look.header
    return drawSlots(slots, { row: { title: state.title, logo: state.logo }, frame }, context, edges(slots, frame, look, look.fieldPadding - look.inset), "header")
}

/** The line between the field and the list. */
function divider({ geometry: { field, list, message }, look }) {
    return list.h || message ? [fill(box(field.x, look.fieldAtEnd ? field.y : field.y + field.h - 1, field.w, 1), look.colors.line)] : []
}

/** The message in place of an empty list. */
function empty({ geometry: { message }, state, look }) {
    return message ? flat(text(state.empty, { w: message.w, height: message.h, size: look.labelSize, color: look.colors.dim, align: "center", font: typeface(look) }), message) : []
}

module.exports = { panel, header, divider, empty }
