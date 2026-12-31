/**
 * Boxes, texts, icons, key caps and bars to draw on the screen with. Put them side by side or one
 * below the other, draw a box around them, and show the result. Each knows its size, so you count no
 * points. With a simple format you can also build your own.
 *
 * It is made for people who write a config or a Spoon and want to draw with `hs.canvas`. What is shown
 * takes no clicks and no keys.
 *
 * The Spoon is young: a new version may rename a function or a setting.
 *
 * ### Places, sizes and colours
 *
 * In the examples below, `spoon` is what `fn` gets, or `hs.spoons.CanvasElements` once the Spoon is
 * loaded.
 *
 * Places and sizes are in points, and `y` counts downwards. A place on the screen counts from the upper
 * left corner of the primary screen, as in `hs.screen` and `hs.window`.
 *
 * A colour is `"#RGB"`, `"#RRGGBB"` or `"#RRGGBBAA"`, where `AA` is how strong it is: `"#FFFFFF80"` is
 * white at half strength. An `HSColor` works too, but names such as `"red"` do not.
 *
 * ### Recipes
 *
 * `row` and `column` give an object again, so they go into each other. The colours are for a dark panel:
 *
 * ```js
 * const { text, keycap, bar, row, column, framed, show } = spoon
 * const panel = { padding: 18, fill: "#242426", radius: 12, border: "#FFFFFF33", shadow: { blur: 24, color: "#00000080", x: 0, y: 8 } }
 * const words = { size: 14, color: "#FFFFFF" }
 *
 * // A message with a dot that says how it went
 * const dot = framed({ w: 10, h: 10 }, { radius: 5, fill: "#30D158" })
 * show(framed(row([dot, text("Backup done", words)], { gap: 10 }), panel), { x: 100, y: 100 })
 *
 * // A level, such as the volume. The number has a fixed width, so that the bar stays where it is
 * const level = (value) => row([
 *     bar(value, { w: 160, h: 8 }, { fill: "#FFFFFF", track: "#FFFFFF33" }),
 *     text(`${Math.round(value * 100)} %`, { ...words, w: 46, align: "right" }),
 * ], { gap: 12 })
 * show(framed(level(0.6), panel), { x: 100, y: 200 })
 *
 * // A list of keys with a title and a thin line below it. The first column has a fixed width
 * const cap = { size: 12, w: 44, height: 22, radius: 5, fill: "#FFFFFF26", color: "#FFFFFF" }
 * const keys = [["⌘ K", "Search"], ["⌘ N", "New note"], ["⌘ ,", "Settings"]]
 * const list = column([
 *     text("Keys", { ...words, font: { textWeight: "semibold" } }),
 *     framed({ w: 160, h: 1 }, { fill: "#FFFFFF33" }),
 *     ...keys.map(([key, label]) => row([keycap(key, cap), text(label, words)], { gap: 12 })),
 * ], { gap: 10 })
 * show(framed(list, panel), { x: 100, y: 300 })
 * ```
 *
 * ### Build your own object
 *
 * What the elements cannot do, you draw yourself. An object is `{ w, h, layers, shadow }`. Its layers are drawn from the first to the last, and their
 * places count from its own upper left corner:
 *
 * ```js
 * const sign = {
 *     w: 80, h: 60,
 *     layers: [
 *         { outline: [[37, 20], [43, 20], [43, 60], [37, 60]], fill: "#8B5A2B" },
 *         { box: { x: 0, y: 0, w: 80, h: 30 }, radius: 4, fill: "#FFFFFF", border: "#222222" },
 *         { text: "Hello", frame: { x: 0, y: 0, w: 80, h: 30 }, size: 16, color: "#222222" },
 *     ],
 * }
 * spoon.show(sign, { x: 200, y: 200 })
 * ```
 *
 * | A layer with | also has |
 * | --- | --- |
 * | `box`, a frame `{ x, y, w, h }` | `radius`, `fill`, `border`, `borderWidth`, `shadow` |
 * | `outline`, a list of points `[x, y]` | `fill`, `border`, `borderWidth`, `shadow` |
 * | `text` | `frame`, `size`, `color`, `align` (centred without it), `font` |
 * | `image`, an `HSImage` | `frame`, `alpha` |
 * | `object`, another object | `x`, `y` |
 *
 * A point of an outline can also be `{ x, y, c1x, c1y, c2x, c2y }`, at the end of a curve. A shadow is
 * `{ blur, color, x, y }`. That of a layer lies behind this layer; that of the object lies behind all
 * of it, and counts for the object that is shown, not for one inside it.
 *
 * A setting that is missing, unknown or of the wrong kind throws an error that names it.
 *
 * What is shown does not change with the object. To show something else, call `remove()` and show the
 * new one.
 *
 * ### Draw on a canvas of your own
 *
 * `show` is the short way. With a canvas of your own, `flat` gives the elements for it, to be put
 * among others:
 *
 * ```js
 * canvas.replaceElements([...spoon.flat(card, { x: 20, y: 20 }), ...spoon.flat(sign, { x: 300, y: 20 })])
 * ```
 *
 * ### Move an object
 *
 * `whole` draws an object as one element, which can be moved. The object needs a canvas of its own for
 * that, which is never shown itself. This moves the `sign` of "Build your own object" to the right,
 * and then removes it:
 *
 * ```js
 * const things = spoon.createThings()
 * const inner = things.add(spoon.flat(sign, { x: 0, y: 0 }), sign)
 * const canvas = hs.canvas.create({ x: 200, y: 200, w: 500, h: 80 })
 * canvas.replaceElements([spoon.whole(sign, inner, spoon.matrix({ x: 10, y: 10 }))])
 * canvas.show()
 *
 * const there = spoon.matrix({ x: 400, y: 10 })
 * hs.canvas.animate({ duration: 2 }, () => canvas.setElementAttribute(0, "transformation", there)).then(() => {
 *     canvas.destroy()
 *     things.destroy()
 * })
 * ```
 *
 * To fade it, change `canvasAlpha` of the element in the same way, from 1 to 0. Give the object a
 * `shadow` for that: without one, each layer fades by itself, and those behind show through.
 *
 * @example
 * hs.spoons.use("CanvasElements", {
 *     fn: ({ text, keycap, row, framed, show }) => {
 *         const card = framed(row([
 *             text("Search with", { size: 15, color: "#FFFFFF" }),
 *             keycap("⌘ K", { size: 13, height: 24, padding: 8, radius: 5, fill: "#FFFFFF26", color: "#FFFFFF" }),
 *         ], { gap: 10 }), { padding: 18, fill: "#242426", radius: 12, border: "#FFFFFF33", shadow: { blur: 24, color: "#00000080", x: 0, y: 8 } })
 *         const shown = show(card)
 *         hs.timer.doAfter(5, () => shown.remove())
 *     },
 * })
 *
 * // or, to see every element, in light and dark:
 * hs.spoons.use("CanvasElements", { fn: (spoon) => spoon.demo() })
 */

const check = require("./lib/check.js")
const core = require("./lib/drawing/index.js")
const { bar: drawBar } = require("./lib/bar.js")
const { gallery } = require("./lib/gallery.js")
const { createStage } = require("./lib/stage.js")

/** @typedef {{ w: number, h: number }} Size */
/** @typedef {{ x: number, y: number }} Place */
/** @typedef {import("./lib/drawing/objects.js").Thing} Thing */
/** @typedef {import("./lib/drawing/objects.js").Matrix} Matrix */

const GAP = 40       // between the two halves of the demo

const stage = createStage()
/** @type {HSTimer | null} */
let ending = null

module.exports = {
    show, textWidth, demo, shutdown,
    text, icon, keycap, bar, framed, row, column,
    /**
     * How strong an icon is drawn that cannot be used now, for `icon`.
     * @type {number}
     */
    FAINT: core.FAINT,
    imageOf, flat, whole, changes, matrix, createThings,
}

/**
 * Shows an object on the screen, over the windows, until it is removed. Clicks go through it.
 * @param {Thing} thing The object
 * @param {Place} [at] Where its upper left corner goes on the screen. Without it, the object is in the middle of the main screen
 * @returns {{ remove(): void }} What is shown. `remove()` takes it away
 */
function show(thing, at) {
    check.object(thing)
    if (at) check.place("show", at)
    return stage.show(thing, at)
}

/**
 * Measures a text on one line.
 * @param {string} text The text
 * @param {Record<string, any>} [font] `textSize`, `textWeight`, `textDesign` and `textFont`, as in `hs.canvas`
 * @returns {number} Its width in points
 */
function textWidth(text, font = {}) {
    return stage.width(text, font)
}

/**
 * Shows every element with its name, in light and dark. It takes no clicks and no keys.
 * @param {number} [seconds] How long
 * @returns {{ remove(): void }} What is shown. `remove()` takes it away sooner
 */
function demo(seconds = 15) {
    const from = { width: stage.width, image: core.imageOf({ app: "com.apple.finder" }) }
    const [light, dark] = [gallery("light", from), gallery("dark", from)]
    const both = [light, dark].map((thing, index) => {
        const { x = 0, y = 0, w = 0, h = 0 } = hs.screen.main()?.frame ?? {}
        const left = x + (w - light.w - GAP - dark.w) / 2
        return stage.show(thing, { x: left + index * (light.w + GAP), y: y + (h - thing.h) / 2 })
    })
    const shown = { remove() { for (const one of both) one.remove() } }
    ending?.stop()
    ending = hs.timer.doAfter(seconds, shown.remove)
    return shown
}

/**
 * Removes all that `show` and `demo` have put on the screen. Called by Hammerspoon 2 when your config
 * is reloaded or it quits.
 */
function shutdown() {
    ending?.stop()
    ending = null
    stage.clear()
}

/**
 * Makes a box: a panel, a tile, a highlight or a thin line. Around an object, it is as large as the
 * object and the padding.
 * @param {Size | Thing} content A size `{ w, h }`, or the object that goes into the box
 * @param {Record<string, any>} style `fill` (a colour, or a list of colours for a gradient from left to right), `radius`, `border` (a colour), `borderWidth` (1 without it) and `shadow` (`{ blur, color, x, y }`). Around an object also `padding`, a number for all sides or `{ x, y }`
 * @returns {Thing} The object
 */
function framed(content, style) {
    if (Array.isArray(/** @type {any} */ (content)?.layers)) check.object(content)
    else check.size("framed", content)
    check.style("framed", style)
    return core.framed(content, style)
}

/**
 * Makes one line of text. It is as wide as it needs. With a width `w` it has that one, and is cut off
 * where it does not fit.
 * @param {string} value The text
 * @param {{ size: number, color: string, w?: number, height?: number, align?: "left" | "center" | "right", font?: Record<string, any> }} style `size` in points, `color`, `w`, `height` (that of a line without it), `align` (`"left"` without it; it shows only with a `w`) and `font`: `textWeight`, `textDesign` or `textFont`, as in `hs.canvas`
 * @param {(text: string, font: object) => number} [width] Measures the text, in place of `textWidth`
 * @returns {Thing} The object
 */
function text(value, style, width = stage.width) {
    check.text("text", value)
    check.style("text", style)
    return core.text(String(value), style, width)
}

/**
 * Makes a bar that shows a share, such as a volume or how much of a task is done.
 * @param {number} value From 0 to 1
 * @param {Size} size `{ w, h }` of the whole bar
 * @param {{ fill: any, track: any, radius?: number }} style `fill`, the colour of the share, or a list for a gradient; `track`, that of the whole bar below it; `radius` (round ends without it). A small share is never shorter than its round ends
 * @returns {Thing} The object
 */
function bar(value, size, style) {
    check.share("the value of bar", value)
    check.size("bar", size)
    check.style("bar", style)
    return drawBar(value, size, style)
}

/**
 * Puts objects side by side. The result is an object again.
 * @param {Thing[]} things The objects, from left to right
 * @param {{ gap?: number, align?: "start" | "center" | "end" }} [style] `gap` between them (none without it), and `align`, their place in the height: at the top (`"start"`), in the middle (without it) or at the bottom (`"end"`)
 * @returns {Thing} The object
 */
function row(things, style = {}) {
    check.objects("row", things)
    check.style("row", style)
    return core.row(things, style)
}

/**
 * Puts objects one below the other. The result is an object again.
 * @param {Thing[]} things The objects, from the top to the bottom
 * @param {{ gap?: number, align?: "start" | "center" | "end" }} [style] `gap` between them (none without it), and `align`, their place in the width: at the left (without it, or `"start"`), in the middle (`"center"`) or at the right (`"end"`)
 * @returns {Thing} The object
 */
function column(things, style = {}) {
    check.objects("column", things)
    check.style("column", style)
    return core.column(things, style)
}

/**
 * Makes an icon, in the proportions of its image.
 * @param {HSImage | null} image The image; `imageOf` gets that of an app, a file or a symbol. Without one, nothing is drawn
 * @param {Size} size `{ w, h }`
 * @param {number} [alpha] How strong it is drawn, from 0 to 1, such as `FAINT`
 * @returns {Thing} The object
 */
function icon(image, size, alpha = 1) {
    check.size("icon", size)
    check.share("the strength of icon", alpha)
    return core.icon(image, size, alpha)
}

/**
 * Makes a key cap, or any other short text in a box, such as a badge. It is as wide as its text, but
 * not narrower than high.
 * @param {string} value The text
 * @param {{ size: number, height: number, color: string, w?: number, padding?: number, font?: Record<string, any>, radius?: number, fill?: any, border?: string, borderWidth?: number }} style `size` of the text, `height`, `color` of the text, `padding` at both sides, or a fixed width `w`; `font` as for `text`; `radius`, `fill`, `border` and `borderWidth` as for `framed`
 * @param {(text: string, font: object) => number} [width] Measures the text, in place of `textWidth`
 * @returns {Thing} The object
 */
function keycap(value, style, width = stage.width) {
    check.text("keycap", value)
    check.style("keycap", style)
    return core.keycap(String(value), style, width)
}

/**
 * Gets the image of an icon, and remembers it. A symbol is black; it has no colour of its own.
 * @param {Record<string, any>} source `{ app: bundleID }`, `{ file: path }` for the icon of a file, `{ path: imageFile }`, `{ symbol: name }` for one of SF Symbols, or an `HSImage`
 * @returns {HSImage | null} The image, or null when there is none
 */
function imageOf(source) {
    return core.imageOf(source)
}

/**
 * Gives the canvas elements of an object, to be put among others.
 * @param {Thing} thing The object
 * @param {Place | Matrix} at Where its upper left corner goes on the canvas, or a matrix, which can be animated
 * @returns {any[]} Elements for an `hs.canvas`
 */
function flat(thing, at) {
    check.object(thing)
    check.place("flat", at)
    return core.flat(thing, at)
}

/**
 * Gives one canvas element that draws an object as a whole, so that it moves as one and has one
 * shadow. The object needs a canvas of its own for that; see "Move an object" above.
 * @param {Thing} thing The object
 * @param {HSCanvas} canvas Its own canvas, from `createThings`
 * @param {Matrix} at Where it goes, from `matrix`
 * @returns {Record<string, any>} An element for an `hs.canvas`
 */
function whole(thing, canvas, at) {
    return core.whole(thing, canvas, at)
}

/**
 * Gives what differs between the elements of an object before and after a change, such as an outline
 * that waves. Both need the same number of layers.
 * @param {any[]} before Elements from `flat`
 * @param {any[]} after Elements from `flat`
 * @returns {[number, string, any][]} For each difference the index of the element, the attribute and its new value
 */
function changes(before, after) {
    return core.changes(before, after)
}

/**
 * Makes a matrix from a place, a size and a direction.
 * @param {{ x: number, y: number, scale?: number, facing?: number }} place `x`, `y`, `scale` (1 without it) and `facing`, where -1 mirrors it
 * @returns {Matrix} The matrix
 */
function matrix(place) {
    return core.matrix(place)
}

/**
 * Makes a keeper for the canvases of objects that are drawn with `whole`. `add(elements, size)` gives a
 * canvas, `change(canvas, changes)` changes it, and `destroy()` removes all of them. Call that
 * yourself, after the canvas that shows them is gone.
 * @returns {ReturnType<typeof core.createThings>} The keeper
 */
function createThings() {
    return core.createThings()
}
