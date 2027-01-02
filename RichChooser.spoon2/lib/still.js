// Works out what a panel that is not opened looks like: the canvas elements of a chooser as it opens. `svg.js` writes
// them as an SVG.

"use strict"

const { check } = require("./options.js")
const { clean } = require("./rows.js")
const { compose, placeText } = require("./layers/index.js")
const { flat } = require("./drawing/objects.js")
const { text: textOf } = require("./drawing/elements.js")
const { withButton } = require("./menu.js")
const { createModel } = require("./model.js")
const { resolve, overOf } = require("./looks.js")
const { placeMenu } = require("./geometry.js")

/**
 * @param {Record<string, any>} given The options of `create()`, `text` for what is in the search field, and `selected`, the index of the highlighted row. `over` has those of the panel below this one, put over the others
 * @param {object} tools
 * @param {string} tools.appearance The one without an `appearance` in the options
 * @param {any} tools.files Reads the themes of VS Code
 * @param {{ guard: (part: string, run: () => any, fallback?: any) => any, report: (part: string, error: unknown) => void }} tools.guards
 * @param {(text: string, font: any) => number} tools.width Measures a text on one line
 * @param {(icon: any, color: string) => any} tools.image Makes the image of an icon
 * @param {boolean} tools.shadow Whether there is room for the shadow
 * @returns {{ elements: any[], look: any, field: any, size: { w: number, h: number }, geometry: any }}
 */
function still({ over, ...given }, tools) {
    const { text = "", selected, ...options } = given
    const { appearance, files, guards: { guard, report }, width, image, shadow } = tools
    if (over && typeof over !== "object") throw new Error('RichChooser: the option "over" must be: object')
    check(options)
    if (typeof text !== "string") throw new Error('RichChooser: the option "text" must be: string')
    const below = over ? still({ ...given, text: "", selected: undefined, title: undefined, footer: undefined, ...over }, tools) : null
    const own = resolve(options, options.appearance ?? appearance, files)
    const look = below ? overOf(own) : own
    const call = (name, ...values) => guard(name, () => options[name]?.(...values))

    const answer = typeof options.rows === "function" ? call("rows", text) : options.rows
    if (typeof answer?.then === "function") throw new Error("RichChooser: a picture cannot wait for the rows, so give them as a list")

    const { title, logo, placeholder, empty = "No results", fieldButtons = [] } = options
    const model = createModel(look, { text, title, logo, placeholder, empty, fieldButtons: fieldButtons ?? [], rowKeys: Boolean(options.rowKeys) })
    // Only the room that the shadow needs.
    const edge = shadow ? Math.ceil(look.shadow + look.shadowDrop) : 1
    model.state.origin = { x: edge, y: edge }
    model.setRows(clean(answer, report))
    if (selected) model.highlight(selected)
    const { row } = model
    const actions = row && options.actions ? clean(call("actions", row), report) : []
    const footer = typeof options.footer === "function" ? call("footer", row) : options.footer
    /** @type {any} */
    const dress = { completion: call("hint", text, row), chips: call("chips", text), footer: withButton(footer, actions, options.actionsButton) }
    model.dress(dress)
    if (below) model.state.origin = placeMenu(below.geometry, { ...below.look, menu: look }, model.places.panel.h)

    const { places: geometry, state } = model
    const context = { geometry, state, look, width, image: (icon, color = look.colors.text) => guard("icon", () => image(icon, color), null) }
    const { elements } = compose(context, guard)
    // There is no native field that shows the text.
    const field = placeText(context, guard)
    const typed = text ? flat(textOf(text, { w: field.w, height: field.h, size: look.fieldSize, color: look.colors.text }), field) : []
    const { x, y, w, h } = geometry.panel
    const size = { w: Math.ceil(x + w) + edge, h: Math.ceil(y + h) + edge }
    return {
        elements: [...below?.elements ?? [], ...elements, ...typed], look, field, geometry,
        size: below ? { w: Math.max(size.w, below.size.w), h: Math.max(size.h, below.size.h) } : size,
    }
}

module.exports = { still }
