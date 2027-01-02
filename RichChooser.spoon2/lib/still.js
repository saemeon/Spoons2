// Works out what a panel that is not opened looks like: the canvas elements of a chooser as it opens. What makes
// a picture of them is in `picture.js` and `svg.js`.

"use strict"

const { check } = require("./options.js")
const { clean } = require("./rows.js")
const { compose, placeText } = require("./layers/index.js")
const { flat } = require("./drawing/objects.js")
const { text: textOf } = require("./drawing/elements.js")
const { withButton } = require("./menu.js")
const { createModel } = require("./model.js")
const { resolve } = require("./looks.js")

/**
 * @param {Record<string, any>} given The options of `create()`, `text` for what is in the search field, and `selected`, the index of the highlighted row
 * @param {object} tools
 * @param {string} tools.appearance The one without an `appearance` in the options
 * @param {any} tools.files Reads the themes of VS Code
 * @param {{ guard: (part: string, run: () => any, fallback?: any) => any, report: (part: string, error: unknown) => void }} tools.guards
 * @param {(text: string, font: any) => number} tools.width Measures a text on one line
 * @param {(icon: any, color: string) => any} tools.image Makes the image of an icon
 * @param {boolean} [tools.shadow] Whether there is room for the shadow
 * @returns {{ elements: any[], look: any, field: any, size: { w: number, h: number } }}
 */
function still({ text = "", selected, ...options }, { appearance, files, guards: { guard, report }, width, image, shadow = true }) {
    check(options)
    if (typeof text !== "string") throw new Error('RichChooser: the option "text" must be: string')
    const look = resolve(options, options.appearance ?? appearance, files)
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
    model.dress({ completion: call("hint", text, row), chips: call("chips", text), footer: withButton(footer, actions, options.actionsButton) })

    const { places: geometry, state } = model
    const context = { geometry, state, look, width, image: (icon, color = look.colors.text) => guard("icon", () => image(icon, color), null) }
    const { elements } = compose(context, guard)
    // There is no native field that shows the text.
    const field = placeText(context, guard)
    const typed = text ? flat(textOf(text, { w: field.w, height: field.h, size: look.fieldSize, color: look.colors.text }), field) : []
    const { w, h } = geometry.panel
    return { elements: [...elements, ...typed], look, field, size: { w: Math.ceil(w) + 2 * edge, h: Math.ceil(h) + 2 * edge } }
}

module.exports = { still }
