/**
 * A menu that you pick from with one key. A hotkey of yours opens a panel of tiles, each with an icon,
 * a name and its key. Press the key, or click the tile, and your function gets the row.
 *
 * - **Two layouts:** `tiles` is a panel in the middle of the screen, for a menu. `guide` is a strip of
 *   small tiles along the lower edge, to show which keys can come next. You can change every size, and draw
 *   on the tiles.
 * - **Themes** for the colours, light and dark: `Amber`, `Violet` and `Graphite`, those of VS Code on
 *   your Mac, or your own. They are the themes of RichChooser, so that a list and a panel can match.
 * - **Keys by themselves:** a row without a key gets a free letter of its name. The arrows and Return
 *   work too.
 * - **Menus with levels, and keys that repeat:** a tile can lead to other tiles, stay open, or act
 *   again while its key is held, as for the volume.
 * - **Only when you need it:** with a `delay`, a person who knows the key never sees the panel.
 *
 * The app in front stays in front, and the letters you press do not reach it while the panel is open. A
 * click beside the panel closes it, which needs the Accessibility permission; the rest works without.
 * For a long list with a search field, use RichChooser.
 *
 * ### What the keys do
 *
 * | Key | What it does |
 * | --- | --- |
 * | a letter or a digit | picks the tile that has it; without such a tile, nothing |
 * | the arrows | move the highlight |
 * | Return | picks the highlighted tile |
 * | backspace | calls `onBack`, or closes the panel |
 * | escape | closes the panel |
 *
 * Other keys, such as space, and keys with Command, Control or Option go to the app in front. A pick closes the panel when you
 * let the key go, so that a held key does not type into that app. Only one panel is open at a time.
 *
 * ### A menu with levels
 *
 * In these examples, `spoon` is what `fn` gets, or `hs.spoons.KeyPanel` once the Spoon is loaded. A row
 * with `leads` leaves the panel open and has an arrow. You show the next rows with `update()`:
 *
 * ```js
 * const menus = {
 *     Home: [
 *         { label: "Work", key: "w", icon: { symbol: "briefcase.fill" }, leads: true },
 *         { label: "Safari", icon: { app: "com.apple.Safari" } },
 *     ],
 *     Work: [
 *         { label: "Mail", icon: { app: "com.apple.mail" } },
 *         { label: "Calendar", icon: { app: "com.apple.iCal" } },
 *     ],
 * }
 * let level = "Home"
 * const go = (name) => {
 *     level = name
 *     return panel.update({ title: name, rows: menus[name] }).select(0)
 * }
 * const panel = spoon.create({
 *     onPick: (row) => row.leads ? go(row.label) : hs.application.launchOrFocus(row.icon.app),
 *     onBack: () => level === "Home" ? panel.hide() : go("Home"),
 * })
 * hs.hotkey.bind(["cmd", "alt"], "m", () => go("Home").show())
 * ```
 *
 * ### A guide that waits, with a key that repeats
 *
 * The keys work at once, and the guide comes only when you hesitate. A row with `stay` leaves the panel
 * open and has a pin; with `repeat` too, it is picked again while its key is held:
 *
 * ```js
 * let brightness = 50
 * const lines = () => [`Brightness: ${brightness}`]
 * const guide = spoon.create({
 *     layout: "guide",
 *     delay: 0.5,
 *     lines: lines(),
 *     rows: [
 *         { label: "Darker", key: "j", icon: { symbol: "sun.min" }, step: -5, stay: true, repeat: true },
 *         { label: "Brighter", key: "k", icon: { symbol: "sun.max" }, step: 5, stay: true, repeat: true },
 *     ],
 *     onPick: (row) => {
 *         brightness = Math.max(0, Math.min(100, brightness + row.step))
 *         guide.update({ lines: lines() })
 *     },
 * })
 * hs.hotkey.bind(["cmd", "alt"], "b", () => guide.show())
 * ```
 *
 * ### Draw on the tiles
 *
 * `onTiles` makes a layer. It returns elements of `hs.canvas` for each tile that you choose. Here a row
 * with `unread` gets a red dot:
 *
 * ```js
 * const dot = spoon.onTiles((row) => row.unread, ({ frame }) => [
 *     { type: "oval", action: "fill", fillColor: "#FF453A", frame: { x: frame.x + frame.w - 9, y: frame.y - 3, w: 12, h: 12 } },
 * ])
 * const inbox = spoon.create({
 *     rows: [{ label: "Mail", unread: true }, { label: "Notes" }],
 *     layers: [dot],
 *     onPick: (row) => hs.ui.alert(row.label).show(),
 * })
 * hs.hotkey.bind(["cmd", "alt"], "i", () => inbox.show())
 * ```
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
 * // or, to see what it can do, with the layout "tiles" or "guide":
 * hs.spoons.use("KeyPanel", { fn: (spoon) => spoon.demo({ layout: "tiles", theme: "Violet" }) })
 */
declare const _exports: {
    /**
     * The layouts, by name: `tiles` and `guide`. They have sizes and places, and no colours. Add your own; it
     * can name another one in `extends`, and then gives only what differs:
     *
     * ```js
     * spoon.layouts.mine = { extends: "tiles", columns: 3 }
     * ```
     *
     * **Sizes**, in points:
     * - `place`: `"middle"` or `"bottom"` of the screen, and `edge`, the distance to the lower edge
     * - the panel: `padding`, `gap` (between tiles), `radius`, `borderWidth` (half of it goes over the
     *   edge), `shadow` (its blur) and `margin` (the room around the panel; a larger shadow needs more)
     * - the texts above the tiles: `titleSize`, `lineHeight`
     * - a tile: `tileWidth`, `tileHeight`, `tileRadius`, `keySize`, `keyRadius`, `labelSize`,
     *   `descriptionSize`
     * - tiles side by side: at most `columns`, or `manyColumns` from `manyTiles` tiles on, and room
     *   for at least `leastColumns`
     *
     * **`parts`** says where the `icon`, `key`, `label`, `description` and `mark` are in a tile:
     * `{ left, top, w, h }`, with `right` in place of `left`, or both and no `w`. A part that is null
     * is left out, as `description` is in `guide`.
     *
     * **`layers`** is what is drawn, from the bottom to the top: names of `layers`, or functions.
     * @type {Record<string, any>}
     */
    layouts: Record<string, any>;
    /**
     * The themes of our own, by name: all colours, without sizes. `Amber` is orange and gold, `Violet` has a
     * strong violet highlight, and `Graphite` is a neutral grey. Each has colours for dark and for light.
     * RichChooser has the same ones. Add your own here, and `themes()` lists it too. It can name another
     * one in `extends`, also one of VS Code, and then gives only what differs:
     *
     * ```js
     * spoon.ownThemes.Mint = { extends: "Graphite", colors: { dark: { accent: "#63E6BE" }, light: { accent: "#087F5B" } } }
     * ```
     *
     * **`colors`** is one set, or `{ light, dark }`. Each is a text such as `"#FF9F0A"`, or `"#FF9F0A80"` for half
     * its strength. What is not given is that of `Graphite`:
     * - the panel: `background`, `border`, `shadow`, `text`, `dim` (the lines and the descriptions) and `symbol`,
     *   which is `text` when it is not given
     * - a tile: `tile`, `tileBorder` and `key`. Without them they are `hover`, `line` and `keycap`, the names that a
     *   theme has for both Spoons
     * - the highlighted tile: `selection`, `selectionBorder` (without it, `accent`), and `selectedText` and
     *   `selectedDim` for a strong highlight
     *
     * `background`, `tile`, `selection` and `key` can be a list: a gradient from left to right. A theme object made
     * for RichChooser works here too; what a panel of tiles has no use for is left aside.
     * @type {Record<string, any>}
     */
    ownThemes: Record<string, any>;
    /**
     * The built-in layers, by name. A layer is a function that takes a context and returns the
     * elements of an `hs.canvas`. They are `panel`, `title`, `lines`, `tiles`, `selection`, `icons`,
     * `keys`, `labels`, `descriptions` and `marks`. The context has `places` (the frames of the `panel`
     * and of the `tiles`), `state` (`title`, `lines`, `rows`, `keys`, `selected`), `look`, and
     * `image(icon, color)`, which makes the image of an icon, a symbol in the colour.
     * @type {Record<string, Function>}
     */
    layers: Record<string, Function>;
    create: typeof create;
    themes: typeof themes;
    onTiles: typeof tileLayer;
    demo: typeof demo;
    shutdown: typeof shutdown;
};
export = _exports;
import panelModule = require("./lib/panel.js");
/**
 * Makes a key panel. It is not shown yet.
 *
 * **A row** is an object, or only a text for its label. Fields of your own are handed back to you.
 * - `label`: its name, which is needed
 * - `key`: a letter or a digit. Without one, the row gets a free letter of its label, or the next free one
 * - `icon`: `{ app: bundleID }`, `{ symbol: name }` for an SF Symbol, `{ file: path }` for the icon of a
 *   file, `{ path: imageFile }`, or an `HSImage`. A symbol gets the colour of the text
 * - `description`: a small text below the label. The layout `guide` does not show it
 * - `enabled`: `false` makes it dim, and it cannot be picked
 * - `stay`: a pick leaves the panel open
 * - `leads`: the same, for a row that leads to other rows
 * - `repeat`: the row is picked again while its key is held. It needs `stay` or `leads`
 * - `id`: tells rows with the same label apart, when `update()` keeps the highlighted one
 *
 * **What it shows:**
 * - `title`, `lines`, a list of texts above the tiles, and `rows`
 * - `layout`: the sizes and the places, as the name of one of `layouts` or an object; `tiles` by default
 * - `theme`: the colours, `Amber` by default. It is the name of one of `themes()`, the path of a theme file for
 *   VS Code, `{ dark, light }` with one for each, or an object as in `ownThemes`
 * - `appearance`: `"light"` or `"dark"`, in place of that of macOS
 * - `layers`: more layers, drawn on top
 * - `delay`: the seconds until it is drawn. Its keys work at once
 * - `screen()`: gives the `HSScreen` to open on, in place of the main one
 * - `escape`: `false` leaves the escape key alone, for a program that has it as a hotkey and closes
 *   the panel itself
 *
 * **What it calls:**
 * - `onPick(row)`: a tile was picked. The panel is closed by then, but not for `stay` and `leads`
 * - `onBack()`: backspace. The panel stays open. Without this function, backspace does what escape does
 * - `onDismiss(reason)`: the person left it without a pick. `"escape"` is for that key, and `"away"` for a
 *   click beside it or another panel that opens. `hide()` does not call it
 *
 * **The panel** has these. All but the last two give the panel back:
 * - `show()` and `hide()`
 * - `update({ title, lines, rows })`: what is not given stays. It works while the panel is closed too
 * - `select(index)`: highlights a row, counted from 0
 * - `pause()` and `resume()`: gives the keys back while the panel stays on the screen, and takes them
 *   again. Call `pause()` before you open a chooser or a text prompt over it, or the panel has the keys
 * - `selected`: the highlighted row, or null
 * - `isVisible`: whether it is open, also while its `delay` or a `pause()` lasts
 *
 * An unknown option throws. A callback or layer that throws later is named in the console, and the
 * rest goes on.
 * @param {Record<string, any>} options What it shows and what it calls
 * @returns {ReturnType<typeof panelModule.create>} The panel
 */
declare function create(options: Record<string, any>): ReturnType<typeof panelModule.create>;
/**
 * Makes a layer that draws on some tiles, for the option `layers` or a layout.
 * @param {(row: any, index: number) => boolean} where Which rows
 * @param {(tile: any, context: any) => any[]} draw Returns the canvas elements for one tile. `tile` has `row`, `index`, `key`, `frame`, `parts` (the frame of each part) and `selected`. `context` is that of a layer
 * @returns {Function} The layer
 */
declare function tileLayer(where: (row: any, index: number) => boolean, draw: (tile: any, context: any) => any[]): Function;
/**
 * The names for the option `theme`: those of `ownThemes`, with the type `"both"`, then the themes for VS Code that
 * are on this Mac, by the name that VS Code shows.
 *
 * Such a theme is dark or light, and stays the same when macOS changes, unless you give two: `{ dark: "Dark
 * Modern", light: "Light Modern" }`. An unknown name throws, and says which there are. Each theme is read once,
 * so reload your config after a change to its file.
 * @returns {{ name: string, type: "both" | "dark" | "light" }[]}
 */
declare function themes(): {
    name: string;
    type: "both" | "dark" | "light";
}[];
/**
 * Opens a panel with made-up rows. A pick only shows the name of the row.
 * @param {Record<string, any>} [options] Options of `create()`, put over those of the demo
 * @returns {ReturnType<typeof panelModule.create>} The panel
 */
declare function demo(options?: Record<string, any>): ReturnType<typeof panelModule.create>;
/**
 * Closes the panel that is open. Called by Hammerspoon 2 when your config is reloaded or it quits.
 */
declare function shutdown(): void;

// Adds KeyPanel to hs.spoons, for configs written in TypeScript. Generated by tools/build.js.
declare global {
    interface HSSpoons { "KeyPanel": HSSpoonOf<typeof _exports> }
    namespace hs.spoons { const KeyPanel: HSSpoons["KeyPanel"] }
}
