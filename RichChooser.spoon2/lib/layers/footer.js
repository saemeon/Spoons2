// The footer: a text at the left, buttons at the right. An element with `button` can be clicked.

"use strict"

const { box, fill, text, typeface } = require("./shapes.js")
const { keycaps, atRight } = require("./marks.js")

const CLEAR = "#00000000"
const GAP = 18

/** One button that ends at `right`. Returns its elements and where it begins. */
function drawButton(button, right, frame, context) {
    const { state, look, width } = context
    const label = String(button.label ?? "")
    const keys = keycaps(button.keys ?? [], context)
    const w = width(label, { textSize: look.descriptionSize, ...typeface(look) }) + 1
    const left = right - keys.w - (button.keys?.length ? 6 : 0) - w
    const area = box(left - 6, frame.y + 4, right - left + 12, frame.h - 8)
    const color = state.hoveredButton === button.id ? look.colors.hover : CLEAR
    return {
        left,
        elements: [
            { ...fill(area, color, 6), button: button.id },
            ...atRight(keys, box(left, frame.y, right - left, frame.h)),
            text(label, box(left, frame.y, w, frame.h), look.descriptionSize, look.colors.text, typeface(look)),
        ],
    }
}

function footer(context) {
    const { geometry: { footer: frame }, state, look } = context
    if (!frame) return []
    /** @type {any[]} */
    const elements = [fill(box(frame.x, frame.y, frame.w, 1), look.colors.line)]
    let right = frame.x + frame.w - look.inset - 6
    for (const button of [...state.footer.buttons ?? []].reverse()) {
        const drawn = drawButton(button, right, frame, context)
        elements.push(...drawn.elements)
        right = drawn.left - GAP
    }
    const left = frame.x + look.inset + look.rowPadding
    if (state.footer.text && right > left) {
        elements.push(text(String(state.footer.text), box(left, frame.y, right - left, frame.h), look.descriptionSize, look.colors.dim, typeface(look)))
    }
    return elements
}

module.exports = { footer }
