/**
 * A list with a search field whose look you can shape as you like. A look is data: sizes,
 * colours, what a row is made of, and the names of the layers that are drawn. You give the rows for a text; the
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
 *             look: "compact",
 *             rows: (text) => fruits.filter((name) => name.toLowerCase().includes(text.toLowerCase())).map((label) => ({ label })),
 *             onPick: (row) => hs.ui.alert(row.label).show(),
 *         })
 *         hs.hotkey.bind(["cmd", "alt"], "f", () => chooser.show())
 *     },
 * })
 *
 * // or, to see what it can do:
 * hs.spoons.use("RichChooser", { fn: (spoon) => spoon.demo("standard") })
 */
declare const _exports: {
    /**
     * The looks, by name: `standard`, `compact` with small rows and a frame around the search
     * field, `large` with rows of two lines, `alfred` in the manner of that launcher, and `plain`, which has
     * only labels and a highlight. Add your own; it can name another one in
     * `extends`, and then gives only what differs:
     *
     * ```js
     * spoon.looks.mine = {
     *     extends: "standard",
     *     width: 560,
     *     colors: { dark: { accent: "#FF9F0A" } },
     * }
     * ```
     *
     * **Sizes**, in points:
     * - the panel: `width`, `radius`, `borderWidth` and `inset` (the room beside the rows)
     * - its shadow: `shadow` (how far it is blurred), `shadowDrop` (how far down it falls; 0 makes a
     *   glow) and `margin` (the room around the panel; a large shadow needs more)
     * - the header: `headerHeight`, `logoSize`, `titleSize`
     * - the search field: `fieldHeight`, `fieldSize` (its text), `fieldPadding`, `fieldRadius`
     * - the list: `listHeight` (the most it gets), `listPadding`, `headingHeight` (0 for no
     *   headings) and `sectionSize`
     * - a row: `rowHeight`, `rowRadius`, `rowPadding`, `iconSize`, `labelSize`, `labelWeight`,
     *   `descriptionSize`
     * - `footerHeight`
     * - a key cap and a badge: `keycap` and `badge`, each `{ size, height, padding, radius, color, fill, border, borderWidth }`,
     *   and `gap` between key caps. `border` and `fill` can be `null`: `keycap: { fill: null, border: "dim" }`
     *   has only an outline
     * - a button: `button`, with `{ size, height, padding, gap, space, radius, iconSize, color, fill, hover, border, borderWidth }`.
     *   `space` is the room between two buttons, and a `height` of 0 is what the line has room for. With only an
     *   icon and `radius: 99` it is round
     *
     * **`top`** is the part of the screen above the panel, such as 0.2.
     *
     * **`textDesign`** is `"default"`, `"monospaced"`, `"rounded"` or `"serif"`, for all texts but
     * that in the search field.
     *
     * **`colors`** is one set, or `{ light, dark }`: `background`, `border`, `shadow`, `field`, `text`,
     * `dim`, `hint`, `accent`, `match`, `line`, `selection`, `hover`, `keycap`, `chip`, `scrollbar`. The
     * colour of an area, such as `background` or `selection`, can be a list: a gradient from left to
     * right.
     *
     * **`layers`** is what is drawn, from the bottom to the top: names of `layers`, or functions.
     *
     * **`row`** in a look says what a row is made of. `slots` go from left to right, and exactly one
     * has `lines`, which take the room that the others leave. `behind` is drawn below them.
     *
     * - a mark in a slot: `{ text, size, weight, design, color, matched }`, `{ image, size }`, `{ keys }` or
     *   `{ badge }`. `text`, `image`, `keys` and `badge` name a field of the row, or are a function of the row
     * - `{ first: [mark, ...] }`: the first mark that has something to draw
     * - `{ lines: [[mark, ...], ...] }`: lines one below the other; an empty line is left out.
     *   With `align: "center"` they are in the middle of the whole width
     * - behind the row: `{ fill, radius }`, or `{ line }` for a line above it
     * - `gap` in a mark or slot: the room next to it
     * - `when` in a mark: `"selected"`, `"hovered"`, `"starts"` (a section), `"divides"` (a
     *   section, but not the first), or a function of the row
     *
     * **`header`** in a look has `slots` like those of a row. The marks take their values from `title` and `logo`, and the
     * header is there when one of them has something to draw. For a look with the logo elsewhere, leave it out here.
     *
     * **`footer`** in a look has `slots` like those of a row, and more: `{ buttons }` for buttons. The marks take their
     * values from what the option `footer` gives, and from `title` and `logo`. With `floating: true` the footer is a
     * box over the end of the list, with `width` (0 for that of the panel), `radius`, `fill`, `border` and `borderWidth`.
     *
     * **`field`** in a look has `slots` too, for what is beside the text of the search field. Exactly one is
     * `{ input: true }`, where the text goes. The others can use `title`, `logo` and `buttons`, which are the
     * `fieldButtons` of `create()`. Buttons can only be at the right. The logo beside the text, and only the title in the header:
     *
     * ```js
     * header: { slots: [{ lines: [[{ text: "title", size: "titleSize" }]], align: "center" }] },
     * field: { slots: [{ image: "logo", size: 20, gap: 10 }, { input: true }, { buttons: "buttons" }] }
     * ```
     *
     * **What it costs.** The panel is drawn anew at each key, each step of the highlight or the wheel, and when the
     * mouse gets to another row. Hammerspoon makes a new picture of each text every time, so the number of texts on
     * the screen decides. One draw takes about 7 ms of processor time, 0.4 ms for each text and 0.1 ms for all else,
     * measured on an Apple M-series Mac that was busy with other things: take it as a comparison. With ten rows:
     *
     * - a panel with labels, as in `plain`: 12 ms
     * - free, within what one can measure: icons, a shadow, a gradient, a divider, a scroll bar, and a layer that has
     *   nothing to draw
     * - a title, a placeholder or a heading: less than 0.5 ms each
     * - a footer with a text and two buttons: 2 ms
     * - in each row: a description or a text at the right 5 ms, a badge 5 ms, two key caps 7 ms
     * - `matched: true` with three letters found in each row: 17 ms, since each part of a label is a text of its own
     * - everything in use: `large` 22 ms, `standard` 29 ms, `compact` 44 ms with its 19 rows. `alfred` should take 27, by
     *   the number of its texts
     *
     * So the cheapest is `plain`, and more goes on top of it: `{ extends: "plain", row: { slots: [...] } }`. A smaller
     * `listHeight` shows fewer rows and saves with every part of them. Opening takes 15 to 18 ms, of which
     * Hammerspoon's own chooser needs 2. A closed chooser costs nothing. `npm run price` in the repository measures all this.
     *
     * Sizes and colours in a row are values, or names of those in the look. **`menu`** in a look has what is
     * different in the menu of actions.
     * @type {Record<string, any>}
     */
    looks: Record<string, any>;
    /**
     * The built-in layers, by name. A layer is a function that takes a context and returns the
     * elements of an `hs.canvas`. They are `panel`, `header`, `fieldBox`, `fieldSlots`, `chips`, `placeholder`,
     * `hint`, `divider`, `empty`, `headings`, `rows`, `scrollbar` and `footer`.
     * @type {Record<string, Function>}
     */
    layers: Record<string, Function>;
    create: typeof create;
    onRows: typeof rowLayer;
    demo: typeof demo;
    shutdown: typeof shutdown;
};
export = _exports;
import chooserModule = require("./lib/chooser.js");
/**
 * Makes a chooser. It is not shown yet.
 *
 * **A row** is `{ label, description, icon, section, keys, accessory, positions, enabled, id }`, or
 * only a text. `label` is needed; fields of your own are handed back to you. `icon` is an
 * `HSImage`, `{ app: bundleID }`, `{ file: path }`, `{ path: imageFile }` or `{ symbol: name }`.
 * A symbol is light or dark as macOS is, not as `appearance` says.
 * `keys` is a list such as `["⌘", "P"]`, and `positions` the places of the matched letters in
 * `label`. `id` tells rows with the same label apart when `refresh()` keeps the highlighted one.
 *
 * **What it shows:**
 * - `rows(text)`: the rows, or a promise of them. A list that never changes works too
 * - `look`: the name of a look, or an object
 * - `appearance`: `"light"` or `"dark"`, in place of that of macOS
 * - `layers`: more layers, drawn on top
 * - `logo`: an icon in the header, given like that of a row
 * - `title`, `placeholder`, and `empty`, the message when there are no rows
 * - `hint(text, row)`: a completion of the text
 * - `chips(text)`: `{ from, to, color }` for each part of the text to tint
 * - `footer(row)`: `{ text, buttons: [{ id, label, icon, keys }] }`. Keys with ⌘, ⌥ or ⌃, and function
 *   keys, run their button while the chooser is open. Others, such as `["↩"]`, are only drawn
 * - `fieldButtons`: a list of such buttons beside the search field, for a look that has a place for them in
 *   `field`. They stay the same while the chooser is open
 * - `actions(row)`: `{ id, label, icon, keys, section, enabled }` for each action on the highlighted
 *   row. ⌘K, or a button that is added to the footer, opens them as a small menu. Escape, typing or
 *   a click elsewhere closes it. The `keys` of an action run it without the menu too
 * - `actionsButton`: `{ label, keys }` in place of "Actions" and ⌘K. An empty list is no key
 * - `screen()`: the `HSScreen` to open on
 *
 * **How it behaves:**
 * - `wrap`: with true, the arrow keys go on from the last row to the first, and back. An input
 *   method loses these keys on the first and last row. Needs the Accessibility permission
 * - `stayOpenWhenEmpty`: with false, Return closes the chooser when there are no rows, or none yet.
 *   By default it stays open
 * - `scrollSpeed`: the points to scroll for a line of the mouse wheel, 10 by default
 *
 * **What it calls:** `onPick(row, modifiers)`, `onDismiss()`, `onButton(id, row)`,
 * `onAction(id, row)`, with the chooser closed already, and `onHighlight(row)`, for the first row
 * too, with null when there is none. An action without an `id` is known by its label.
 *
 * An unknown option throws. A callback or layer that throws later is named in the console, and the
 * rest goes on.
 * @param {Record<string, any>} options What it shows and what it calls
 * @returns {ReturnType<typeof chooserModule.create>} The chooser: `show(text)`, `hide()`, `refresh()`, `setText(text)`, `select(index)`, `text`, `selected` and `isVisible`
 */
declare function create(options: Record<string, any>): ReturnType<typeof chooserModule.create>;
/**
 * Makes a layer that draws on some rows, for the option `layers` or a look.
 * @param {(row: any, index: number) => boolean} where Which rows
 * @param {(place: any, context: any) => any[]} draw Returns the canvas elements for one row. `place` has `row`, `index`, `frame`, `selected`, `hovered` and `starts`
 * @returns {Function} The layer
 */
declare function rowLayer(where: (row: any, index: number) => boolean, draw: (place: any, context: any) => any[]): Function;
/**
 * Opens a chooser with made-up rows.
 * @param {string | Record<string, any>} [look] A look or its name
 * @param {Record<string, any>} [options] Options put over those of the demo
 * @returns {ReturnType<typeof chooserModule.create>} The chooser
 */
declare function demo(look?: string | Record<string, any>, options?: Record<string, any>): ReturnType<typeof chooserModule.create>;
/**
 * Closes every chooser. Called by Hammerspoon 2 when your config is reloaded or it quits.
 */
declare function shutdown(): void;

// Adds RichChooser to hs.spoons, for configs written in TypeScript. Generated by tools/build.js.
declare global {
    interface HSSpoons { "RichChooser": HSSpoonOf<typeof _exports> }
    namespace hs.spoons { const RichChooser: HSSpoons["RichChooser"] }
}
