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
 * ### Draw on a canvas of your own
 *
 * `show` is the short way. With a canvas of your own, `flat` gives the elements for it, to be put
 * among others:
 *
 * ```js
 * canvas.replaceElements([...spoon.flat(card, { x: 20, y: 20 }), ...spoon.flat(sign, { x: 300, y: 20 })])
 * ```
 *
 * To move or fade an object as one thing, or to give it one shadow, draw it with `whole`.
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
declare const _exports: {
    show: typeof show;
    textWidth: typeof textWidth;
    demo: typeof demo;
    shutdown: typeof shutdown;
    framed: typeof framed;
    line: typeof line;
    icon: typeof icon;
    keycap: typeof keycap;
    /**
     * How strong an icon is drawn that cannot be used now, for `icon`.
     * @type {number}
     */
    FAINT: number;
    imageOf: typeof imageOf;
    flat: typeof flat;
    whole: typeof whole;
    changes: typeof changes;
    matrix: typeof matrix;
    createThings: typeof createThings;
    chain: typeof chain;
    merge: typeof merge;
    createGuard: typeof createGuard;
};
export = _exports;
import core = require("./lib/drawing/index.js");
export type Size = {
    w: number;
    h: number;
};
export type Place = {
    x: number;
    y: number;
};
export type Thing = import("./lib/drawing/objects.js").Thing;
export type Matrix = import("./lib/drawing/objects.js").Matrix;
/**
 * Shows an object on the screen, over the windows, until it is removed.
 * @param {Thing} thing The object
 * @param {Place} [at] Where its upper left corner goes on the screen. Without it, the object is in the middle of the main screen
 * @returns {{ remove(): void }} What is shown. `remove()` takes it away
 */
declare function show(thing: Thing, at?: Place): {
    remove(): void;
};
/**
 * Measures a text on one line.
 * @param {string} text The text
 * @param {Record<string, any>} [font] `textSize`, `textWeight`, `textDesign` and `textFont`, as in `hs.canvas`
 * @returns {number} Its width in points
 */
declare function textWidth(text: string, font?: Record<string, any>): number;
/**
 * Shows every element with its name, in light and dark. It takes no clicks and no keys.
 * @param {number} [seconds] How long
 * @returns {{ remove(): void }} What is shown. `remove()` takes it away sooner
 */
declare function demo(seconds?: number): {
    remove(): void;
};
/**
 * Removes all that `show` and `demo` have put on the screen. Called by Hammerspoon 2 when your config
 * is reloaded or it quits.
 */
declare function shutdown(): void;
/**
 * Makes a box: a panel, a tile, a highlight, or the frame around a field.
 * @param {Size} size `{ w, h }`
 * @param {Record<string, any>} style `fill` (a colour, or a list of colours for a gradient from left to right), `radius`, `border` (a colour), `borderWidth` (1 without it) and `shadow` (`{ blur, color, x, y }`)
 * @returns {Thing} The object
 */
declare function framed(size: Size, style: Record<string, any>): Thing;
/**
 * Makes one line of text, in the middle of its height, and cut off where it does not fit.
 * @param {string} text The text
 * @param {Size} size `{ w, h }`
 * @param {{ size: number, color: string, align?: "left" | "center" | "right", font?: Record<string, any> }} style `size` in points, `color`, `align` (`"left"` without it) and `font`: `textWeight`, `textDesign` or `textFont`, as in `hs.canvas`
 * @returns {Thing} The object
 */
declare function line(text: string, size: Size, style: {
    size: number;
    color: string;
    align?: "left" | "center" | "right";
    font?: Record<string, any>;
}): Thing;
/**
 * Makes an icon, in the proportions of its image.
 * @param {HSImage} image The image; `imageOf` gets that of an app, a file or a symbol
 * @param {Size} size `{ w, h }`
 * @param {number} [alpha] How strong it is drawn, from 0 to 1, such as `FAINT`
 * @returns {Thing} The object
 */
declare function icon(image: HSImage, size: Size, alpha?: number): Thing;
/**
 * Makes a key cap, or any other short text in a box, such as a badge. It is as wide as its text, but
 * not narrower than high.
 * @param {string} text The text
 * @param {{ size: number, height: number, color: string, w?: number, padding?: number, font?: Record<string, any>, radius?: number, fill?: any, border?: string, borderWidth?: number }} style `size` of the text, `height`, `color` of the text, `padding` at both sides, or a fixed width `w`; `font` as for `line`; `radius`, `fill`, `border` and `borderWidth` as for `framed`
 * @param {(text: string, font: object) => number} [width] Measures the text, in place of `textWidth`
 * @returns {Thing} The object
 */
declare function keycap(text: string, style: {
    size: number;
    height: number;
    color: string;
    w?: number;
    padding?: number;
    font?: Record<string, any>;
    radius?: number;
    fill?: any;
    border?: string;
    borderWidth?: number;
}, width?: (text: string, font: object) => number): Thing;
/**
 * Gets the image of an icon, and remembers it. A symbol is black; it has no colour of its own.
 * @param {Record<string, any>} source `{ app: bundleID }`, `{ file: path }` for the icon of a file, `{ path: imageFile }`, `{ symbol: name }`, or an `HSImage`
 * @returns {HSImage | null} The image, or null when there is none
 */
declare function imageOf(source: Record<string, any>): HSImage | null;
/**
 * Gives the canvas elements of an object, to be put among others.
 * @param {Thing} thing The object
 * @param {Place | Matrix} at Where its upper left corner goes on the canvas, or a matrix, which can be animated
 * @returns {any[]} Elements for an `hs.canvas`
 */
declare function flat(thing: Thing, at: Place | Matrix): any[];
/**
 * Gives one canvas element that draws an object as a whole, so that it moves and fades as one and has
 * one shadow. The object needs a canvas of its own for that, which is never shown itself:
 *
 * ```js
 * const things = spoon.createThings()
 * const inner = things.add(spoon.flat(sign, { x: 0, y: 0 }), sign)
 * canvas.replaceElements([spoon.whole(sign, inner, spoon.matrix({ x: 40, y: 40 }))])
 * ```
 * @param {Thing} thing The object
 * @param {HSCanvas} canvas Its own canvas, from `createThings`
 * @param {Matrix} at Where it goes, from `matrix`
 * @returns {Record<string, any>} An element for an `hs.canvas`
 */
declare function whole(thing: Thing, canvas: HSCanvas, at: Matrix): Record<string, any>;
/**
 * Gives what differs between the elements of an object before and after a change, such as an outline
 * that waves. Both need the same number of layers.
 * @param {any[]} before Elements from `flat`
 * @param {any[]} after Elements from `flat`
 * @returns {[number, string, any][]} For each difference the index of the element, the attribute and its new value
 */
declare function changes(before: any[], after: any[]): [number, string, any][];
/**
 * Makes a matrix from a place, a size and a direction.
 * @param {{ x: number, y: number, scale?: number, facing?: number }} place `x`, `y`, `scale` (1 without it) and `facing`, where -1 mirrors it
 * @returns {Matrix} The matrix
 */
declare function matrix(place: {
    x: number;
    y: number;
    scale?: number;
    facing?: number;
}): Matrix;
/**
 * Makes a keeper for the canvases of objects that are drawn with `whole`. `add(elements, size)` gives a
 * canvas, `change(canvas, changes)` changes it, and `destroy()` removes all of them. Call that
 * yourself, after the canvas that shows them is gone.
 * @returns {ReturnType<typeof core.createThings>} The keeper
 */
declare function createThings(): ReturnType<typeof core.createThings>;
/**
 * Finds a look and all that it extends. A look is an object with settings that can name another one
 * in `extends`, and then has only what differs.
 * @param {string | Record<string, any>} look A name, or an object
 * @param {Record<string, any>} looks The looks by name
 * @param {string} name The name that stands before a mistake, such as that of your Spoon
 * @returns {any[]} The looks, for `merge`
 */
declare function chain(look: string | Record<string, any>, looks: Record<string, any>, name: string): any[];
/**
 * Puts looks over each other, the last one on top.
 * @param {any[]} looks The looks
 * @param {"light" | "dark"} appearance Which of the `colors` to take, when a look has them for `light` and `dark`
 * @param {string[]} [inner] Names of settings that are objects, and are put over each other too
 * @returns {Record<string, any>} One look
 */
declare function merge(looks: any[], appearance: "light" | "dark", inner?: string[]): Record<string, any>;
/**
 * Makes a guard for code that is not yours, such as a callback. `guard(part, run, fallback)` runs a
 * function and gives `fallback` when it throws; `report(part, error)` writes a mistake to the console,
 * each one once, until `reset()`.
 * @param {string} name The name that stands before each message, such as that of your Spoon
 * @returns {ReturnType<typeof core.createGuard>} The guard
 */
declare function createGuard(name: string): ReturnType<typeof core.createGuard>;

// Adds CanvasElements to hs.spoons, for configs written in TypeScript. Generated by tools/build.js.
declare global {
    interface HSSpoons { "CanvasElements": HSSpoonOf<typeof _exports> }
    namespace hs.spoons { const CanvasElements: HSSpoons["CanvasElements"] }
}
