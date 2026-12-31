// Draws a panel as a picture, from the same model and layers as a chooser that is open.

"use strict"

const { check } = require("./options.js")
const { clean } = require("./rows.js")
const { compose, placeText } = require("./layers/index.js")
const { createGuard } = require("./drawing/report.js")
const { flat } = require("./drawing/objects.js")
const { text: textOf } = require("./drawing/elements.js")
const { withButton } = require("./menu.js")
const { createModel } = require("./model.js")
const { resolve } = require("./looks.js")
const themeFiles = require("./drawing/host/themes.js")
const { createPage, systemAppearance } = require("./host/page.js")
const { imageOf, enlarge } = require("./drawing/host/icons.js")

/**
 * @param {Record<string, any>} given The options of `create()`, and `text` for what is in the search field
 * @returns {HSImage | null}
 */
function draw({ text = "", ...options }) {
    check(options)
    if (typeof text !== "string") throw new Error('RichChooser: the option "text" must be: string')
    const look = resolve(options, options.appearance ?? systemAppearance(), themeFiles)
    const { guard, report } = createGuard("RichChooser")
    const call = (name, ...values) => guard(name, () => options[name]?.(...values))

    const answer = typeof options.rows === "function" ? call("rows", text) : options.rows
    if (typeof answer?.then === "function") throw new Error("RichChooser: a picture cannot wait for the rows, so give them as a list")

    const { title, logo, placeholder, empty = "No results", fieldButtons = [] } = options
    const model = createModel(look, { text, title, logo, placeholder, empty, fieldButtons: fieldButtons ?? [] })
    // Only the room that the shadow needs.
    const edge = Math.ceil(look.shadow + look.shadowDrop)
    model.state.origin = { x: edge, y: edge }
    model.setRows(clean(answer, report))
    const { row } = model
    const actions = row && options.actions ? clean(call("actions", row), report) : []
    const footer = typeof options.footer === "function" ? call("footer", row) : options.footer
    model.dress({ completion: call("hint", text, row), chips: call("chips", text), footer: withButton(footer, actions, options.actionsButton) })

    /** @type {Map<any, any>} */
    const copies = new Map()
    // The icons of apps are HDR, and then so is a picture with one of them: most programs show that pale.
    function plain(icon, color) {
        const image = imageOf(icon, color)
        if (!image || image.template || icon.symbol) return image
        if (!copies.has(image)) copies.set(image, enlarge(image))
        return copies.get(image)
    }

    const page = createPage()
    try {
        const { places: geometry, state } = model
        const context = { geometry, state, look, width: page.width, image: (icon, color = look.colors.text) => guard("icon", () => plain(icon, color), null) }
        const { elements } = compose(context, guard)
        // There is no native field that shows the text.
        const frame = placeText(context, guard)
        const typed = text ? flat(textOf(text, { w: frame.w, height: frame.h, size: look.fieldSize, color: look.colors.text }), frame) : []
        const { w, h } = geometry.panel
        return page.pictureOf([...elements, ...typed], { w: Math.ceil(w) + 2 * edge, h: Math.ceil(h) + 2 * edge })
    } finally { page.destroy() }
}

module.exports = { draw }
