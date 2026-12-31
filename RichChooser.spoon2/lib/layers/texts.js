// What the texts of a row need: the design of the font, and the matched letters as parts. Pure.

"use strict"

/** The design of the system font, for a text that is not in the field. */
const typeface = (look, design = look.textDesign) => design === "default" ? {} : { textDesign: design }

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

module.exports = { typeface, runs }
