// What can be drawn in a slot: a text, an image, key caps, a badge, a checkbox or buttons. A mark is made
// into a piece once: the piece knows its size and draws itself in a frame. It does not know where in the row it is. Pure.

"use strict"

const { flat } = require("../drawing/objects.js")
const { FAINT, SPARE, icon, keycap, row: rowOf, text: textOf } = require("../drawing/elements.js")
const { box, lineHeight } = require("../drawing/shapes.js")
const { button } = require("./composed.js")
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
function boxOf(style, height, look) {
    const { fill, border, borderWidth, radius } = styleOf(style, look)
    return { fill: fill ?? CLEAR, radius: Math.min(radius, height / 2), ...border ? { border, borderWidth } : {} }
}

// A tick, in a square with a side of 24.
const TICK = [[6, 12], [10.5, 16.5], [18.5, 8], [16.7, 6.3], [10.5, 13], [7.7, 10.3]]
const isSolid = (color) => /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{6}ff)$/i.test(color)

/** A checkbox: an empty box, or one that is filled, with a tick in the colour of what is behind the row. */
function checkboxOf(checked, { colors, checkbox: { size, radius } }, selected) {
    const frame = box(0.5, 0.5, size - 1, size - 1)
    if (!checked) return { w: size, h: size, layers: [{ box: frame, radius, border: colors.text, borderWidth: 1.5 }] }
    const [highlight, ground] = [colors.selection, colors.background].map((color) => [color].flat()[0])
    const tick = TICK.map(([x, y]) => [x * size / 24, y * size / 24])
    return { w: size, h: size, layers: [
        { box: frame, radius, fill: colors.text, border: colors.text, borderWidth: 1.5 },
        { outline: tick, fill: selected && isSolid(highlight) ? highlight : ground },
    ] }
}

// The most that a button gets by itself, however high its line is.
const HIGHEST = 32

/** The buttons of a mark, each as an object with its id. */
function buttonsOf(mark, { row, frame }, { look, state, width, image }) {
    const { button: style } = look
    const height = style.height || Math.min(HIGHEST, frame.h - 8)
    return (valueOf(mark.buttons, row) ?? []).map(({ id, label, keys, icon: given }) => {
        const drawn = given ? image(given, colorOf(style.color, look)) : null
        const fill = state.hoveredButton === id ? style.hover : style.fill
        const all = {
            ...boxOf({ ...style, fill }, height, look), size: sizeOf(style.size, look), height, padding: style.padding, gap: style.gap,
            color: colorOf(style.color, look), font: typeface(look), keycap: styleOf(look.keycap, look),
        }
        const picture = drawn ? icon(drawn, { w: style.iconSize, h: style.iconSize }) : null
        return { id, thing: button(asText(label), (keys ?? []).map(String), all, width, picture) }
    })
}

/** @typedef {{ w: number, h: number, draw: (frame: { x: number, y: number, w: number, h: number }) => any[] }} Piece */

/** A piece of one object, which begins where the frame does, in the middle of its height. */
const pieceOf = (thing) => ({ w: thing.w, h: thing.h, draw: (frame) => flat(thing, { x: frame.x, y: frame.y + (frame.h - thing.h) / 2 }) })

/** What makes the piece of each kind of mark. A piece without a width has nothing to draw. */
const kinds = {
    text: textPiece,
    image(mark, { row }, { look, image }) {
        const size = sizeOf(mark.size, look)
        return {
            w: size, h: lineHeight(size),
            draw(frame) {
                const given = valueOf(mark.image, row)
                const drawn = given ? image(given, look.colors.text, size) : null
                return drawn ? pieceOf(icon(drawn, { w: size, h: size }, row.enabled === false ? FAINT : 1)).draw(frame) : []
            },
        }
    },
    keys: (mark, { row }, { look, width }) => pieceOf(rowOf((valueOf(mark.keys, row) ?? []).map((key) => keycap(String(key), styleOf(look.keycap, look), width)), { gap: look.keycap.gap })),
    badge(mark, { row }, { look, width }) {
        const value = asText(valueOf(mark.badge, row))
        if (!value) return { w: 0, h: 0, draw: () => [] }
        const piece = pieceOf(keycap(value, styleOf(look.badge, look), width))
        // It is left out when it does not fit.
        return { ...piece, draw: (frame) => piece.w > frame.w ? [] : piece.draw(frame) }
    },
    checkbox(mark, { row, selected }, { look }) {
        const value = valueOf(mark.checkbox, row)
        return typeof value === "boolean" && row.enabled !== false ? pieceOf(checkboxOf(value, look, selected)) : { w: 0, h: 0, draw: () => [] }
    },
    buttons(mark, place, context) {
        const all = buttonsOf(mark, place, context)
        const { space } = context.look.button
        return {
            w: rowOf(all.map(({ thing }) => thing), { gap: space }).w, h: 0,
            // From the right, so that the last one ends where the frame does.
            draw(frame) {
                let right = frame.x + frame.w
                return [...all].reverse().flatMap(({ id, thing }) => {
                    right -= thing.w
                    const [area, ...rest] = flat(thing, { x: right, y: frame.y + (frame.h - thing.h) / 2 })
                    right -= space
                    return [{ ...area, button: id }, ...rest]
                })
            },
        }
    },
}

/** A text. Matched letters are parts of their own. It is cut where its frame ends. */
function textPiece(mark, { row }, { look, width }) {
    const size = sizeOf(mark.size, look)
    const height = lineHeight(size)
    const color = colorOf(mark.color ?? (row.enabled === false ? "dim" : "text"), look)
    const weight = mark.weight && (look[mark.weight] ?? mark.weight)
    const parts = runs(asText(valueOf(mark.text, row)), mark.matched ? row.positions : []).map(({ text, matched }) => {
        const style = {
            size, height, align: mark.align, color: matched ? look.colors.match : color,
            font: { ...matched ? { textWeight: "bold" } : weight ? { textWeight: weight } : {}, ...typeface(look, mark.design) },
        }
        const thing = textOf(text, style, width)
        return { thing, w: thing.w - SPARE, cut: (w) => textOf(text, { ...style, w }) }
    })
    return {
        w: parts.reduce((sum, { w }) => sum + w, 0), h: height,
        draw(frame) {
            const y = frame.y + (frame.h - height) / 2
            const before = mark.align === "right" ? SPARE : 0
            let { x } = frame
            return parts.flatMap(({ thing, w, cut }) => {
                const at = x
                const room = frame.x + frame.w - x
                x += w
                // Sums of widths are not exact.
                if (w <= room + 0.01) return flat(thing, { x: at - before, y })
                // A cut text needs room for a letter and the ellipsis.
                return room > size * 2 ? flat(cut(room), { x: at, y }) : []
            })
        },
    }
}

/**
 * What a mark makes of a row, or of the values for another part.
 * @param {any} mark
 * @param {any} place `row` is what the marks take their values from, `frame` where they go
 * @param {any} context
 * @returns {Piece}
 */
const make = (mark, place, context) => kinds[Object.keys(kinds).find((name) => name in mark) ?? ""](mark, place, context)

module.exports = { make, valueOf, sizeOf, colorOf, boxOf }
