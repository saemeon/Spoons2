/**
 * A short, fixed list as tiles, each with a key that picks it. A look is data: sizes, colours,
 * where things are in a tile, and the names of the layers that are drawn. The look `tiles` is a
 * panel in the middle of the screen; `guide` shows small tiles along the lower edge, for the keys
 * that can follow another key.
 *
 * It is a building block for a config or another Spoon. The app in front stays in front. While the
 * panel is open it takes the letters, the digits, the arrows, return, backspace and escape. A click
 * beside the panel closes it, which needs the Accessibility permission. For a list to search, use
 * RichChooser.
 *
 * @example
 * hs.spoons.use("KeyPanel", {
 *     fn: (spoon) => {
 *         const panel = spoon.create({
 *             title: "Open",
 *             rows: [
 *                 { label: "Safari", key: "s", icon: { app: "com.apple.Safari" } },
 *                 { label: "Notes", key: "n", icon: { app: "com.apple.Notes" } },
 *             ],
 *             onPick: (row) => hs.application.launchOrFocus(row.icon.app),
 *         })
 *         hs.hotkey.bind(["cmd", "alt"], "o", () => panel.show())
 *     },
 * })
 *
 * // or, to see what it can do:
 * hs.spoons.use("KeyPanel", { fn: (spoon) => spoon.demo("guide") })
 */
declare const _exports: {
    /**
     * The looks, by name: `tiles` and `guide`. Add your own; it can name another one in `extends`,
     * and then gives only what differs:
     *
     * ```js
     * spoon.looks.mine = {
     *     extends: "tiles",
     *     columns: 3,
     *     colors: { dark: { key: "#FF9F0A" } },
     * }
     * ```
     *
     * **Sizes**, in points:
     * - `place`: `"middle"` or `"bottom"` of the screen, and `edge`, the distance to the lower edge
     * - the panel: `padding`, `gap` (between tiles), `radius`, `borderWidth`, `shadow` (its blur) and `margin` (the
     *   room around the panel; a larger shadow needs more)
     * - the texts above the tiles: `titleSize`, `lineHeight`
     * - a tile: `tileWidth`, `tileHeight`, `tileRadius`, `keySize`, `keyRadius`, `labelSize`,
     *   `descriptionSize`
     * - tiles side by side: at most `columns`, or `manyColumns` from `manyTiles` tiles on, and room
     *   for at least `leastColumns`
     *
     * **`parts`** says where the `icon`, `key`, `label`, `description` and `mark` are in a tile:
     * `{ left, top, w, h }`, with `right` in place of `left`, or both and no `w`. A part that is null
     * is left out.
     *
     * **`colors`** is one set, or `{ light, dark }`: `background`, `border`, `text`, `dim`, `symbol`,
     * `tile`, `tileBorder`, `selection`, `selectionBorder`, `key`.
     *
     * **`layers`** is what is drawn, from the bottom to the top: names of `layers`, or functions.
     * @type {Record<string, any>}
     */
    looks: Record<string, any>;
    /**
     * The built-in layers, by name. A layer is a function that takes a context and returns the
     * elements of an `hs.canvas`. They are `panel`, `title`, `lines`, `tiles`, `selection`, `icons`,
     * `keys`, `labels`, `descriptions` and `marks`.
     * @type {Record<string, Function>}
     */
    layers: Record<string, Function>;
    create: typeof create;
    onTiles: typeof tileLayer;
    demo: typeof demo;
    shutdown: typeof shutdown;
};
export = _exports;
import panelModule = require("./lib/panel.js");
/**
 * Makes a key panel. It is not shown yet.
 *
 * **A row** is `{ label, key, icon, description, enabled, stay, leads, repeat, id }`, or only a
 * text. `label` is needed; fields of your own are handed back to you. `key` is a letter or a digit;
 * without one, the row gets a free letter of its label. `icon` is an `HSImage`, `{ app: bundleID }`,
 * `{ file: path }`, `{ path: imageFile }` or `{ symbol: name }`. A pick closes the panel, but not
 * with `stay`, or with `leads` for a row that leads to others. `repeat` picks the row again while
 * its key is held. `id` tells rows with the same label apart when `update()` keeps the highlighted
 * one.
 *
 * **What it shows:**
 * - `title`, `lines`, a list of texts above the tiles, and `rows`
 * - `look`: the name of a look, or an object
 * - `appearance`: `"light"` or `"dark"`, in place of that of macOS
 * - `layers`: more layers, drawn on top
 * - `delay`: the seconds until it is drawn. Its keys work at once
 * - `screen()`: the `HSScreen` to open on
 * - `escape`: `false` leaves the escape key alone, for a program that has it as a hotkey and closes
 *   the panel itself
 *
 * **What it calls:** `onPick(row)`, `onBack()` for backspace, which closes the panel without it,
 * and `onDismiss(reason)`, with `"escape"` or `"away"`.
 *
 * **Good to know:** a pick that closes the panel happens when the key is let go, so that a held key
 * does not type into the app in front. A row that stays is picked when the key goes down. Before a
 * row that stays opens a chooser or a text prompt, call `pause()`, and `resume()` when that is done:
 * until then the panel would have the keys.
 *
 * An unknown option throws. A callback or layer that throws later is named in the console, and the
 * rest goes on.
 * @param {Record<string, any>} options What it shows and what it calls
 * @returns {ReturnType<typeof panelModule.create>} The panel: `show()`, `hide()`, `update({ title, lines, rows })`, `select(index)`, `pause()`, `resume()`, `selected` and `isVisible`
 */
declare function create(options: Record<string, any>): ReturnType<typeof panelModule.create>;
/**
 * Makes a layer that draws on some tiles, for the option `layers` or a look.
 * @param {(row: any, index: number) => boolean} where Which rows
 * @param {(tile: any, context: any) => any[]} draw Returns the canvas elements for one tile. `tile` has `row`, `index`, `key`, `frame`, `parts` and `selected`
 * @returns {Function} The layer
 */
declare function tileLayer(where: (row: any, index: number) => boolean, draw: (tile: any, context: any) => any[]): Function;
/**
 * Opens a panel with made-up rows.
 * @param {string | Record<string, any>} [look] A look or its name
 * @param {Record<string, any>} [options] Options put over those of the demo
 * @returns {ReturnType<typeof panelModule.create>} The panel
 */
declare function demo(look?: string | Record<string, any>, options?: Record<string, any>): ReturnType<typeof panelModule.create>;
/**
 * Closes the panel that is open. Called by Hammerspoon 2 when your config is reloaded or it quits.
 */
declare function shutdown(): void;

// Adds KeyPanel to hs.spoons, for configs written in TypeScript. Generated by tools/build.js.
declare global {
    interface HSSpoons { "KeyPanel": HSSpoonOf<typeof _exports> }
    namespace hs.spoons { const KeyPanel: HSSpoons["KeyPanel"] }
}
