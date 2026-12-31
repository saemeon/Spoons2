/**
 * A list with a search field that can look like the launcher you know. A look is data: sizes,
 * colours, and the names of the layers that are drawn. You give the rows for a text; the
 * chooser draws them with sections, separators, matched letters, keys and buttons.
 *
 * It is a building block for a config or another Spoon, and filters nothing itself. The search
 * field is Hammerspoon's own Chooser, so typing and the arrow keys work as there. Tab takes the
 * completion that is shown. The mouse wheel and the page keys need the Accessibility permission.
 *
 * @example
 * hs.spoons.use("RichChooser", {
 *     fn: (spoon) => {
 *         const fruits = ["Apple", "Banana", "Cherry"]
 *         const chooser = spoon.create({
 *             look: "vscode",
 *             rows: (text) => fruits.filter((name) => name.toLowerCase().includes(text.toLowerCase())).map((label) => ({ label })),
 *             onPick: (row) => hs.ui.alert(row.label).show(),
 *         })
 *         hs.hotkey.bind(["cmd", "alt"], "f", () => chooser.show())
 *     },
 * })
 *
 * // or, to see what it can do:
 * hs.spoons.use("RichChooser", { fn: (spoon) => spoon.demo("raycast") })
 */

const chooserModule = require("./lib/chooser.js")
const { layers, onRows } = require("./lib/layers.js")
const { looks } = require("./lib/looks.js")

/** @type {any[]} */
const made = []

module.exports = {
    /**
     * The looks, by name. Add your own; it can name another one in `extends`.
     * @type {Record<string, any>}
     */
    looks,

    /**
     * The built-in layers, by name. A layer is a function that takes a context and returns the
     * elements of an `hs.canvas`.
     * @type {Record<string, Function>}
     */
    layers,

    create, onRows: rowLayer, demo, shutdown,
}

/**
 * Makes a chooser. It is not shown yet.
 *
 * A row is `{ label, description, icon, section, keys, accessory, positions, enabled }`; only
 * `label` is needed, and other fields are handed back to you. `icon` is an `HSImage`,
 * `{ app: bundleID }`, `{ file: path }`, `{ path: imageFile }` or `{ symbol: name }`. `keys` is a
 * list such as `["⌘", "P"]`, and `positions` the places of the matched letters in `label`.
 *
 * The options are `rows(text)`, which returns the rows or a promise of them, `look`, a name or an
 * object, `appearance`, `"light"` or `"dark"` in place of that of macOS, `layers`, drawn on top, `title`, `placeholder`, `empty`, `hint(text, row)`, which returns
 * a completion of the text, `chips(text)`, which returns `{ from, to, color }` for parts of the text
 * to tint, `footer(row)`, which returns `{ text, buttons: [{ id, label, keys }] }`, `screen()`,
 * `onPick(row, modifiers)`, `onDismiss()`, `onHighlight(row)` and `onButton(id, row)`.
 * @param {Record<string, any>} options What it shows and what it calls
 * @returns {ReturnType<typeof chooserModule.create>} The chooser: `show(text)`, `hide()`, `refresh()`, `setText(text)`, `select(index)`, `text`, `selected` and `isVisible`
 */
function create(options) {
    const chooser = chooserModule.create(options)
    made.push(chooser)
    return chooser
}

/**
 * Makes a layer that draws on some rows, for the option `layers` or a look.
 * @param {(row: any, index: number) => boolean} where Which rows
 * @param {(place: any, context: any) => any[]} draw Returns the canvas elements for one row. `place` has `row`, `index`, `frame`, `selected`, `hovered` and `starts`
 * @returns {Function} The layer
 */
function rowLayer(where, draw) {
    return onRows(where, draw)
}

/**
 * Opens a chooser with made-up rows.
 * @param {string | Record<string, any>} [look] A look or its name
 * @param {Record<string, any>} [options] Options put over those of the demo
 * @returns {ReturnType<typeof chooserModule.create>} The chooser
 */
function demo(look = "raycast", options = {}) {
    return create({ ...require("./lib/demo.js").options, look, ...options }).show()
}

/**
 * Closes every chooser. Called by Hammerspoon 2 when your config is reloaded or it quits.
 */
function shutdown() {
    for (const chooser of made) chooser.hide()
}
