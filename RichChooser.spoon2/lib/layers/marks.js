// What can be drawn in a slot: a text, an image or key caps. A mark tells how wide it is and draws
// itself between two edges. It does not know where in the row it is. Pure.

"use strict"

const { box, text, typeface, caps, runs, lineHeight } = require("./shapes.js")

/** A size of the look by its name, or a number as it is. */
const sizeOf = (size, look) => typeof size === "string" ? look[size] : size

/** A colour of the look by its name, or a colour as it is. */
const colorOf = (color, look) => look.colors[color] ?? color

/** What a row has for a mark: a field by its name, or what a function makes of the row. */
const valueOf = (source, row) => typeof source === "function" ? source(row) : row[source]

const asText = (value) => value === undefined || value === null ? "" : String(value)

/** The kinds of marks. `width` is 0 when there is nothing to draw. */
const kinds = {
    text: {
        width: (mark, { row }, context) => partsOf(mark, row, context).reduce((sum, { w }) => sum + w, 0),
        draw: drawText,
    },
    image: {
        width: (mark, _place, { look }) => sizeOf(mark.size, look),
        draw(mark, { row }, frame, { look, image }) {
            const icon = valueOf(mark.image, row)
            const drawn = icon ? image(icon) : null
            if (!drawn) return []
            const size = sizeOf(mark.size, look)
            return [{ type: "image", image: drawn, imageAlpha: row.enabled === false ? 0.4 : 1, frame: box(frame.x, frame.y + (frame.h - size) / 2, size, size) }]
        },
    },
    keys: {
        width(mark, { row }, context) {
            const keys = valueOf(mark.keys, row) ?? []
            return keys.length ? -caps(keys, 0, box(0, 0, 0, 0), context).left : 0
        },
        draw: (mark, { row }, frame, context) => caps(valueOf(mark.keys, row), frame.x + frame.w, frame, context).elements,
    },
}

/** The parts of a text with their fonts and widths. Matched letters are parts of their own. */
function partsOf(mark, row, { look, width }) {
    const value = asText(valueOf(mark.text, row))
    const weight = mark.weight && (look[mark.weight] ?? mark.weight)
    return runs(value, mark.matched ? row.positions : []).map(({ text: part, matched }) => {
        const font = { ...matched ? { textWeight: "bold" } : weight ? { textWeight: weight } : {}, ...typeface(look, mark.design) }
        return { part, matched, font, w: width(part, { textSize: sizeOf(mark.size, look), ...font }) }
    })
}

/** A text is cut where the frame ends. */
function drawText(mark, { row }, frame, context) {
    const { look } = context
    const size = sizeOf(mark.size, look)
    const color = colorOf(mark.color ?? (row.enabled === false ? "dim" : "text"), look)
    if (mark.align === "right") return [text(asText(valueOf(mark.text, row)), frame, size, color, { textAlignment: "right", ...typeface(look, mark.design) })]
    const elements = []
    let { x } = frame
    for (const { part, matched, font, w } of partsOf(mark, row, context)) {
        const room = Math.min(w + 1, frame.x + frame.w - x)
        // A cut text needs room for a letter and the ellipsis.
        if (room > w || room > size * 2) elements.push(text(part, box(x, frame.y, room, frame.h), size, matched ? look.colors.match : color, font))
        x += w
    }
    return elements
}

const kindOf = (mark) => kinds[Object.keys(kinds).find((name) => name in mark) ?? ""]

/** The height of a line that holds a mark. */
const heightOf = (mark, look) => mark.keys ? look.keycap.height : lineHeight(sizeOf(mark.size, look))

module.exports = { kindOf, sizeOf, colorOf, heightOf, kinds }
