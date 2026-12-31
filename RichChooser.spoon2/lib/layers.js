// What is drawn. A layer is a function that takes the context and returns canvas elements; the
// panel itself is one. A look names its layers from the bottom to the top.

"use strict"

/**
 * @typedef {object} Context What a layer gets
 * @property {any} geometry The rectangles, from `geometry.measure`
 * @property {any} state `text`, `rows`, `selected`, `hovered`, `hint`, `title`, `footer`, `empty`, `placeholder`, `chips`
 * @property {any} look Sizes and colours
 * @property {(text: string, font: object) => number} width Measures a text
 * @property {(icon: any) => any} image Makes the image of an icon
 */
/** @typedef {(context: Context) => any[]} Draw */

const box = (x, y, w, h) => ({ x, y, w, h })
const fill = (frame, color, radius = 0) => ({ type: "rectangle", action: "fill", frame, fillColor: color, roundedRectRadii: radius })
// The height of a line of the system font. A canvas draws text at the top of its frame, so a higher frame would lift it.
const lineHeight = (size) => Math.ceil(size * 1.2)

/** One line of text, centred on the height of `frame`. */
function text(value, frame, size, color, more = {}) {
    const h = lineHeight(size)
    return {
        type: "text", text: value, textSize: size, textColor: color, textAlignment: "left", textLineBreak: "truncateTail",
        frame: box(frame.x, frame.y + (frame.h - h) / 2, frame.w, h), ...more,
    }
}

/** Key caps that end at `right`. Returns them and where they begin. */
function caps(keys, right, frame, { look, width }) {
    const elements = []
    const { size, height, gap } = look.keycap
    let x = right
    for (const key of [...keys].reverse()) {
        const w = Math.max(height, width(key, { textSize: size }) + 10)
        x -= w
        const cap = box(x, frame.y + (frame.h - height) / 2, w, height)
        elements.push(fill(cap, look.colors.keycap, 4), text(key, cap, size, look.colors.text, { textAlignment: "center" }))
        x -= gap
    }
    return { elements, left: x + gap }
}

/** Splits a label into matched and other parts. */
function runs(label, positions = []) {
    const matched = new Set(positions)
    /** @type {{ text: string, matched: boolean }[]} */
    const parts = []
    for (let index = 0; index < label.length; index++) {
        const last = parts.at(-1)
        if (last && last.matched === matched.has(index)) last.text += label[index]
        else parts.push({ text: label[index], matched: matched.has(index) })
    }
    return parts
}

/** Marks a layer as part of the list: it moves with the rows and is cut off at the list's edges. */
const inList = (/** @type {Draw} */ draw) => Object.assign(draw, { area: "list" })

/**
 * A layer that draws on some rows.
 * @param {(row: any, index: number) => boolean} where Which rows
 * @param {(place: { row: any, index: number, frame: any, selected: boolean, hovered: boolean, starts: boolean }, context: Context) => any[]} draw What to draw on each of them
 */
const onRows = (where, draw) => inList((context) => context.geometry.rows.filter((one) => where(one.row, one.index)).flatMap((one) => draw(one, context)))

const everyRow = (draw) => onRows(() => true, draw)

/** The space right of the label that belongs to what stands at the right end of a row. */
function rightOf(place, context) {
    const { row, frame, starts } = place
    const { look, width } = context
    const right = frame.x + frame.w - look.rowPadding
    if (look.sectionNames && starts) return right - width(row.section, { textSize: look.sectionSize })
    if (row.keys?.length) return caps(row.keys, right, frame, context).left
    if (row.accessory) return right - width(row.accessory, { textSize: look.descriptionSize })
    return right
}

/** @type {Record<string, Draw>} */
const layers = {
    panel: ({ geometry, look }) => [{
        ...fill(geometry.panel, look.colors.background, look.radius), action: "strokeAndFill", strokeColor: look.colors.border, strokeWidth: 1,
        withShadow: true, shadow: { blurRadius: look.shadow, color: { red: 0, green: 0, blue: 0, alpha: 0.4 }, offset: { x: 0, y: look.shadow / 3 } },
    }],

    title: ({ geometry, state, look }) => geometry.header ? [text(state.title, geometry.header, look.labelSize - 1, look.colors.text, { textAlignment: "center" })] : [],

    // The frame around the search field.
    fieldBox: ({ geometry: { field }, look }) => [{
        type: "rectangle", action: "strokeAndFill", frame: box(field.x + look.inset, field.y + 4, field.w - 2 * look.inset, field.h - 8),
        fillColor: look.colors.field, strokeColor: look.colors.accent, strokeWidth: 1, roundedRectRadii: 3,
    }],

    // The native field is transparent and lies above the canvas, so these are behind its text.
    placeholder: ({ geometry: { field }, state, look }) => state.text || !state.placeholder ? []
        : [text(state.placeholder, box(field.x + look.fieldPadding, field.y, field.w - 2 * look.fieldPadding, field.h), look.fieldSize, look.colors.dim)],
    hint: ({ geometry: { field }, state, look, width }) => {
        if (!state.hint) return []
        const typed = width(state.text, { textSize: look.fieldSize })
        const room = field.w - 2 * look.fieldPadding - typed
        // A text longer than the field is scrolled by it, and then nobody knows where it ends.
        return room < look.fieldSize * 2 ? [] : [text(state.hint, box(field.x + look.fieldPadding + typed, field.y, room, field.h), look.fieldSize, look.colors.hint)]
    },
    chips: ({ geometry: { field }, state, look, width }) => (state.chips ?? []).filter(({ from, to }) => to > from && to <= state.text.length).map(({ from, to, color }) => {
        const font = { textSize: look.fieldSize }
        const left = width(state.text.slice(0, from), font)
        const h = look.fieldSize * 1.5
        return fill(box(field.x + look.fieldPadding + left - 3, field.y + (field.h - h) / 2, width(state.text.slice(from, to), font) + 6, h), color ?? look.colors.chip, 4)
    }),

    divider: ({ geometry: { field, list, message }, look }) => list.h || message ? [fill(box(field.x, field.y + field.h - 1, field.w, 1), look.colors.line)] : [],
    empty: ({ geometry: { message }, state, look }) => message ? [text(state.empty, message, look.labelSize, look.colors.dim, { textAlignment: "center" })] : [],

    headings: inList(({ geometry, look }) => geometry.headings.map(({ text: name, frame }) => text(name, box(frame.x + look.rowPadding, frame.y, frame.w, frame.h), look.sectionSize, look.colors.dim, { textWeight: "semibold" }))),
    hover: onRows(() => true, ({ frame, hovered, selected }, { look }) => hovered && !selected ? [fill(frame, look.colors.hover, look.rowRadius)] : []),
    selection: onRows(() => true, ({ frame, selected }, { look }) => selected ? [fill(frame, look.colors.selection, look.rowRadius)] : []),
    // A line above the first row of each section but the first in the list.
    separators: everyRow(({ index, frame, starts }, { look }) => starts && index > 0 ? [fill(box(frame.x, frame.y - 0.5, frame.w, 1), look.colors.line)] : []),
    // The section's name at the right end of its first row, as VS Code has it.
    sectionNames: everyRow(({ row, frame, starts }, { look }) => starts ? [text(row.section, box(frame.x, frame.y, frame.w - look.rowPadding, frame.h), look.sectionSize, look.colors.accent, { textAlignment: "right" })] : []),

    icons: everyRow(({ row, frame }, { look, image }) => {
        const drawn = row.icon ? image(row.icon) : null
        return drawn ? [{ type: "image", image: drawn, imageAlpha: row.enabled === false ? 0.4 : 1, frame: box(frame.x + look.rowPadding, frame.y + (frame.h - look.iconSize) / 2, look.iconSize, look.iconSize) }] : []
    }),
    labels: everyRow((place, context) => {
        const { row, frame } = place
        const { look, width } = context
        const end = rightOf(place, context) - 10
        const color = row.enabled === false ? look.colors.dim : look.colors.text
        const elements = []
        let x = frame.x + look.rowPadding + (look.iconSize ? look.iconSize + 10 : 0)
        const put = (value, size, ink, font = {}) => {
            const w = width(value, { textSize: size, ...font })
            const room = Math.min(w + 1, end - x)
            // A cut text needs room for a letter and the ellipsis.
            if (room > w || room > size * 2) elements.push(text(value, box(x, frame.y, room, frame.h), size, ink, font))
            x += w
        }
        for (const part of runs(row.label, look.colors.match ? row.positions : [])) {
            put(part.text, look.labelSize, part.matched ? look.colors.match : color, { textWeight: part.matched ? "bold" : look.labelWeight })
        }
        x += 8
        if (row.description) put(row.description, look.descriptionSize, look.colors.dim)
        return elements
    }),
    // Keys, or else a short text, at the right end of a row.
    accessories: everyRow(({ row, frame, starts }, context) => {
        const { look } = context
        const right = frame.x + frame.w - look.rowPadding
        if (look.sectionNames && starts) return []
        if (row.keys?.length) return caps(row.keys, right, frame, context).elements
        return row.accessory ? [text(row.accessory, box(frame.x, frame.y, frame.w - look.rowPadding, frame.h), look.descriptionSize, look.colors.dim, { textAlignment: "right" })] : []
    }),
    scrollbar: inList(({ geometry: { list, contentHeight, scroll }, look }) => {
        if (contentHeight <= list.h) return []
        const h = Math.max(24, list.h * list.h / contentHeight)
        return [fill(box(list.x + list.w - 5, list.y + 2 + (list.h - h - 4) * scroll / (contentHeight - list.h), 3, h), look.colors.scrollbar, 1.5)]
    }),

    footer: (context) => {
        const { geometry: { footer: frame, panel }, state, look, width } = context
        if (!frame) return []
        /** @type {any[]} */
        const elements = [fill(box(panel.x, frame.y, panel.w, 1), look.colors.line)]
        let x = frame.x + frame.w - look.inset - 6
        for (const button of [...state.footer.buttons ?? []].reverse()) {
            const right = x
            const keys = caps(button.keys ?? [], x, frame, context)
            const w = width(button.label, { textSize: look.descriptionSize }) + 1
            x = keys.left - (button.keys?.length ? 6 : 0) - w
            const area = box(x - 6, frame.y + 4, right - x + 12, frame.h - 8)
            elements.push({ ...fill(area, state.hoveredButton === button.id ? look.colors.hover : "#00000000", 6), button: button.id }, ...keys.elements, text(button.label, box(x, frame.y, w, frame.h), look.descriptionSize, look.colors.text))
            x -= 18
        }
        if (state.footer.text) elements.push(text(state.footer.text, box(frame.x + look.inset + look.rowPadding, frame.y, x - frame.x - look.inset - look.rowPadding, frame.h), look.descriptionSize, look.colors.dim))
        return elements
    },
}

/**
 * Draws all layers of a look, one above the other.
 * @param {Context} context
 * @returns {{ elements: any[], buttons: { id: any, frame: any }[] }} The canvas elements, and where the buttons are
 */
function compose(context) {
    const elements = []
    const buttons = []
    let clipped = false
    for (const entry of context.look.layers) {
        const draw = typeof entry === "function" ? entry : layers[entry]
        if (!draw) throw new Error(`RichChooser: there is no layer "${entry}"`)
        const list = draw.area === "list"
        if (list !== clipped) {
            elements.push(list ? { type: "rectangle", action: "clip", frame: context.geometry.list } : { type: "resetClip" })
            clipped = list
        }
        for (const { button, ...element } of draw(context)) {
            if (button !== undefined) buttons.push({ id: button, frame: element.frame })
            elements.push(element)
        }
    }
    return { elements, buttons }
}

module.exports = { layers, compose, onRows, runs }
