/**
 * Boxes, texts, icons and key caps to draw on the screen with, and a simple format to build your
 * own things from. An object is a list of layers with a size. You say what it is once, and then show
 * it at a place, move it, or put it into another one.
 *
 * It is made for people who write a config or a Spoon and want to draw with `hs.canvas`, without
 * counting points for each element. What is shown takes no clicks and no keys.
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
 * ### Build your own object
 *
 * An object is `{ w, h, layers, shadow }`. Its layers are drawn from the first to the last, and their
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
 *     fn: ({ framed, line, keycap, show }) => {
 *         const card = {
 *             w: 240, h: 60,
 *             layers: [
 *                 { object: framed({ w: 240, h: 60 }, { fill: "#242426", radius: 12, border: "#FFFFFF33" }), x: 0, y: 0 },
 *                 { object: line("Search with", { w: 120, h: 24 }, { size: 15, color: "#FFFFFF" }), x: 20, y: 18 },
 *                 { object: keycap("⌘ K", { size: 13, height: 24, padding: 8, radius: 5, fill: "#FFFFFF26", color: "#FFFFFF" }), x: 150, y: 18 },
 *             ],
 *             shadow: { blur: 24, color: "#00000080", x: 0, y: 8 },
 *         }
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
    framed, line, icon, keycap,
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
 * Makes a box: a panel, a tile, a highlight, or the frame around a field.
 * @param {Size} size `{ w, h }`
 * @param {Record<string, any>} style `fill` (a colour, or a list of colours for a gradient from left to right), `radius`, `border` (a colour), `borderWidth` (1 without it) and `shadow` (`{ blur, color, x, y }`)
 * @returns {Thing} The object
 */
function framed(size, style) {
    check.size("framed", size)
    check.style("framed", style)
    return core.framed(size, style)
}

/**
 * Makes one line of text, in the middle of its height, and cut off where it does not fit.
 * @param {string} text The text
 * @param {Size} size `{ w, h }`
 * @param {{ size: number, color: string, align?: "left" | "center" | "right", font?: Record<string, any> }} style `size` in points, `color`, `align` (`"left"` without it) and `font`: `textWeight`, `textDesign` or `textFont`, as in `hs.canvas`
 * @returns {Thing} The object
 */
function line(text, size, style) {
    check.text("line", text)
    check.size("line", size)
    check.style("line", style)
    return core.line(text, size, style)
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
    check.alpha(alpha)
    return core.icon(image, size, alpha)
}

/**
 * Makes a key cap, or any other short text in a box, such as a badge. It is as wide as its text, but
 * not narrower than high.
 * @param {string} text The text
 * @param {{ size: number, height: number, color: string, w?: number, padding?: number, font?: Record<string, any>, radius?: number, fill?: any, border?: string, borderWidth?: number }} style `size` of the text, `height`, `color` of the text, `padding` at both sides, or a fixed width `w`; `font` as for `line`; `radius`, `fill`, `border` and `borderWidth` as for `framed`
 * @param {(text: string, font: object) => number} [width] Measures the text, in place of `textWidth`
 * @returns {Thing} The object
 */
function keycap(text, style, width = stage.width) {
    check.text("keycap", text)
    check.style("keycap", style)
    return core.keycap(String(text), style, width)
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
