// The canvas elements that layers are made of. Pure.

"use strict"

/** @typedef {{ x: number, y: number, w: number, h: number }} Frame */

const box = (x, y, w, h) => ({ x, y, w, h })

/** A frame with less room at its left and right. */
const inset = (frame, left, right = left) => box(frame.x + left, frame.y, frame.w - left - right, frame.h)

/** A filled rectangle. A list of colours is a gradient from left to right. */
const fill = (frame, color, radius = 0) => ({
    type: "rectangle", action: "fill", frame, roundedRectRadii: radius,
    ...Array.isArray(color) ? { fillGradient: "linear", fillGradientColors: color } : { fillColor: color },
})

/** The design of the system font, for a text that is not in the field. */
const typeface = (look, design = look.textDesign) => design === "default" ? {} : { textDesign: design }

/** A text without line breaks. It keeps its length, so that places in it stay right. */
const oneLine = (value) => String(value).replace(/[\r\n\t\u2028\u2029]/g, " ")

// The height of a line of the system font. A canvas draws text at the top of its frame, so a
// higher frame would lift it.
const lineHeight = (size) => Math.ceil(size * 1.2)

/** One line of text, centred on the height of `frame`. */
function text(value, frame, size, color, more = {}) {
    const h = lineHeight(size)
    return {
        type: "text", text: oneLine(value), textSize: size, textColor: color, textAlignment: "left", textLineBreak: "truncateTail",
        frame: box(frame.x, frame.y + (frame.h - h) / 2, frame.w, h), ...more,
    }
}

/** Key caps that end at `right`. Returns them and where they begin. */
function caps(keys, right, frame, { look, width }) {
    const { size, height, gap } = look.keycap
    const elements = []
    let x = right
    for (const key of [...keys].reverse()) {
        const w = Math.max(height, width(String(key), { textSize: size }) + 10)
        x -= w
        const cap = box(x, frame.y + (frame.h - height) / 2, w, height)
        elements.push(fill(cap, look.colors.keycap, look.keycap.radius))
        elements.push(text(String(key), cap, size, look.colors.text, { textAlignment: "center" }))
        x -= gap
    }
    return { elements, left: keys.length ? x + gap : right }
}

const letters = new Intl.Segmenter(undefined, { granularity: "grapheme" })

/**
 * Splits a label into matched and other parts. A letter of several code units, such as an emoji,
 * is never cut: it is matched when one of its units is.
 * @param {string} label
 * @param {number[]} [positions]
 * @returns {{ text: string, matched: boolean }[]}
 */
function runs(label, positions) {
    if (!positions?.length) return label ? [{ text: label, matched: false }] : []
    const places = new Set(positions)
    const parts = []
    for (const { segment, index } of letters.segment(label)) {
        const matched = [...Array(segment.length).keys()].some((offset) => places.has(index + offset))
        const last = parts.at(-1)
        if (last && last.matched === matched) last.text += segment
        else parts.push({ text: segment, matched })
    }
    return parts
}

module.exports = { box, inset, fill, typeface, text, lineHeight, oneLine, caps, runs }
