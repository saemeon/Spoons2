// The footer: a text at the left, buttons at the right. An element with `button` can be clicked.

"use strict"

const { flat } = require("../drawing/objects.js")
const { line } = require("../drawing/elements.js")
const { box, fill } = require("../drawing/shapes.js")
const { button } = require("./composed.js")
const { styleOf } = require("./marks.js")
const { typeface } = require("./texts.js")

const CLEAR = "#00000000"
const PADDING = 6
const GAP = 6        // between the area under the mouse of two buttons

function footer(context) {
    const { geometry: { footer: frame }, state, look, width } = context
    if (!frame) return []
    /** @type {any[]} */
    const elements = [fill(box(frame.x, frame.y, frame.w, 1), look.colors.line)]
    const font = typeface(look)
    const style = { size: look.descriptionSize, height: frame.h - 8, padding: PADDING, gap: 6, radius: 6, color: look.colors.text, font, keycap: styleOf(look.keycap, look) }
    let right = frame.x + frame.w - look.inset
    for (const { id, label, keys } of [...state.footer.buttons ?? []].reverse()) {
        const fillColor = state.hoveredButton === id ? look.colors.hover : CLEAR
        const drawn = button(String(label ?? ""), (keys ?? []).map(String), { ...style, fill: fillColor }, width)
        right -= drawn.w
        const [area, ...rest] = flat(drawn, { x: right, y: frame.y + 4 })
        elements.push({ ...area, button: id }, ...rest)
        right -= GAP
    }
    right -= PADDING
    const left = frame.x + look.inset + look.rowPadding
    if (state.footer.text && right > left) {
        elements.push(...flat(line(String(state.footer.text), { w: right - left, h: frame.h }, { size: look.descriptionSize, color: look.colors.dim, font }), { x: left, y: frame.y }))
    }
    return elements
}

module.exports = { footer }
