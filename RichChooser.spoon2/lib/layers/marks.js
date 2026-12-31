// What can be drawn in a slot: a text, an image, key caps, a badge or buttons. A mark tells how wide it is and draws
// itself between two edges. It does not know where in the row it is. Pure.

"use strict"

const { flat } = require("../drawing/objects.js")
const { FAINT, icon, keycap, line } = require("../drawing/elements.js")
const { lineHeight } = require("../drawing/shapes.js")
const { beside, button } = require("./composed.js")
const { typeface, runs } = require("./texts.js")

/** A size of the look by its name, or a number as it is. */
const sizeOf = (size, look) => typeof size === "string" ? look[size] : size

/** A colour of the look by its name, or a colour as it is. */
const colorOf = (color, look) => look.colors[color] ?? color

/** What a row has for a mark: a field by its name, or what a function makes of the row. */
const valueOf = (source, row) => typeof source === "function" ? source(row) : row[source]

const asText = (value) => value === undefined || value === null ? "" : String(value)

/** The settings of an object in a look, with the colours for their names. */
const styleOf = (style, look) => ({
    ...style, color: colorOf(style.color, look), fill: style.fill && colorOf(style.fill, look), border: style.border && colorOf(style.border, look),
})

const CLEAR = "#00000000"

/** A box of the look with a height. Its corners are never rounder than half of that. */
const boxOf = ({ fill, border, borderWidth, radius }, height, look) => ({
    fill: fill ? colorOf(fill, look) : CLEAR, radius: Math.min(radius, height / 2), ...border ? { border: colorOf(border, look), borderWidth } : {},
})

// The most that a button gets by itself, however high its line is.
const HIGHEST = 32

/** The buttons of a mark, each as an object with its id. */
function buttonsOf(mark, { row, frame }, { look, state, width, image }) {
    const { button: style } = look
    const height = style.height || Math.min(HIGHEST, frame.h - 8)
    return (valueOf(mark.buttons, row) ?? []).map(({ id, label, keys, icon: given }) => {
        const drawn = given ? image(given) : null
        const fill = state.hoveredButton === id ? style.hover : style.fill
        const all = {
            ...boxOf({ ...style, fill }, height, look), size: sizeOf(style.size, look), height, padding: style.padding, gap: style.gap,
            color: colorOf(style.color, look), font: typeface(look), keycap: styleOf(look.keycap, look),
        }
        const picture = drawn ? icon(drawn, { w: style.iconSize, h: style.iconSize }) : null
        return { id, thing: button(asText(label), (keys ?? []).map(String), all, width, picture) }
    })
}

/** Some key caps as one object. */
const keycaps = (keys, { look, width }) => beside(keys.map((key) => keycap(String(key), styleOf(look.keycap, look), width)), look.keycap.gap)

const badge = (value, { look, width }) => keycap(value, styleOf(look.badge, look), width)

/** An object at the right end of a frame, in the middle of its height. */
const atRight = (thing, frame) => flat(thing, { x: frame.x + frame.w - thing.w, y: frame.y + (frame.h - thing.h) / 2 })

/** The kinds of marks. `width` is 0 when there is nothing to draw. */
const kinds = {
    text: {
        width: (mark, { row }, context) => partsOf(mark, row, context).reduce((sum, { w }) => sum + w, 0),
        draw: drawText,
    },
    image: {
        width: (mark, _place, { look }) => sizeOf(mark.size, look),
        draw(mark, { row }, frame, { look, image }) {
            const given = valueOf(mark.image, row)
            const drawn = given ? image(given) : null
            if (!drawn) return []
            const size = sizeOf(mark.size, look)
            return flat(icon(drawn, { w: size, h: size }, row.enabled === false ? FAINT : 1), { x: frame.x, y: frame.y + (frame.h - size) / 2 })
        },
    },
    keys: {
        width: (mark, { row }, context) => keycaps(valueOf(mark.keys, row) ?? [], context).w,
        draw: (mark, { row }, frame, context) => atRight(keycaps(valueOf(mark.keys, row), context), frame),
    },
    badge: {
        width(mark, { row }, context) {
            const value = asText(valueOf(mark.badge, row))
            return value ? badge(value, context).w : 0
        },
        // It begins where the frame does, and is left out when it does not fit.
        draw(mark, { row }, frame, context) {
            const thing = badge(asText(valueOf(mark.badge, row)), context)
            return thing.w > frame.w ? [] : atRight(thing, { ...frame, w: thing.w })
        },
    },
    buttons: {
        width(mark, place, context) {
            const all = buttonsOf(mark, place, context)
            return all.reduce((sum, { thing }) => sum + thing.w, 0) + context.look.button.space * Math.max(0, all.length - 1)
        },
        // From the right, so that the last one ends where the frame does.
        draw(mark, place, frame, context) {
            let right = frame.x + frame.w
            return buttonsOf(mark, place, context).reverse().flatMap(({ id, thing }) => {
                right -= thing.w
                const [area, ...rest] = flat(thing, { x: right, y: frame.y + (frame.h - thing.h) / 2 })
                right -= context.look.button.space
                return [{ ...area, button: id }, ...rest]
            })
        },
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
    if (mark.align === "right") return flat(line(asText(valueOf(mark.text, row)), frame, { size, color, align: "right", font: typeface(look, mark.design) }), frame)
    const elements = []
    let { x } = frame
    for (const { part, matched, font, w } of partsOf(mark, row, context)) {
        const room = Math.min(w + 1, frame.x + frame.w - x)
        // A cut text needs room for a letter and the ellipsis.
        if (room > w || room > size * 2) elements.push(...flat(line(part, { w: room, h: frame.h }, { size, color: matched ? look.colors.match : color, font }), { x, y: frame.y }))
        x += w
    }
    return elements
}

const kindOf = (mark) => kinds[Object.keys(kinds).find((name) => name in mark) ?? ""]

/** The height of a line that holds a mark. */
const heightOf = (mark, look) => mark.keys ? look.keycap.height : mark.badge ? look.badge.height : lineHeight(sizeOf(mark.size, look))

module.exports = { kindOf, sizeOf, colorOf, heightOf, boxOf }
