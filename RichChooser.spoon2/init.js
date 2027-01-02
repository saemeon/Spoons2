/**
 * A list with a search field, to build a launcher, a picker or a command palette with. You give the rows for a
 * text and say what happens with the one that is picked; the chooser draws them and takes the keys and the mouse.
 *
 * - **Rows** with an icon, a description, key caps, matched letters and sections
 * - **While you type**: a grey completion that Tab takes, tinted parts of the text, and rows that may come later, as a promise
 * - **Number keys**: ⌘1 to ⌘0 pick one of the first ten rows, and the rows can show them
 * - **Checkboxes**, to choose several rows: Return or a click ticks one, and the list stays open
 * - **Actions** for the highlighted row, in a small menu on ⌘K or by keys of their own, and buttons in the footer and beside the field
 * - **Six layouts**: `standard`, `large`, `compact`, `spacious`, `plain` and `grid`, which shows tiles in place of a list. Or one of your own, as data: sizes, and what a row, the header, the footer and the field are made of
 * - **Themes** for the colours, light and dark: `Amber`, `Violet` and `Graphite`, those of VS Code on your Mac, or your own. Each goes with each layout
 * - **An SVG** of any layout and theme without opening it, for a web page or a preview in your settings
 *
 * It filters and ranks nothing: which rows fit a text is up to you. The search field is Hammerspoon's own
 * Chooser, so typing, accents, input methods and the arrow keys work as there. The mouse wheel, the page keys, `wrap` and the arrow keys of a grid need the
 * Accessibility permission; typing, the arrow keys in a list and picking work without it. VoiceOver cannot read the rows yet.
 *
 * @example
 * hs.spoons.use("RichChooser", {
 *     fn: (spoon) => {
 *         const fruits = ["Apple", "Banana", "Cherry"]
 *         const chooser = spoon.create({
 *             layout: "compact",
 *             theme: "Graphite",
 *             rows: (text) => fruits.filter((name) => name.toLowerCase().includes(text.toLowerCase())),
 *             onPick: (row) => hs.ui.alert(row.label).show(),
 *         })
 *         hs.hotkey.bind(["cmd", "alt"], "f", () => chooser.show())
 *     },
 * })
 *
 * // or a small launcher, with icons, sections, a completion and actions:
 * hs.spoons.use("RichChooser", {
 *     fn: (spoon) => {
 *         const all = [
 *             { label: "Safari", icon: { app: "com.apple.Safari" }, section: "apps", app: "com.apple.Safari" },
 *             { label: "Notes", icon: { app: "com.apple.Notes" }, section: "apps", app: "com.apple.Notes" },
 *             { label: "Lock the screen", icon: { symbol: "lock" }, section: "commands", run: () => hs.caffeinate.lockScreen() },
 *         ]
 *         const begins = (row, text) => row.label.toLowerCase().startsWith(text.toLowerCase())
 *         const launcher = spoon.create({
 *             placeholder: "Open an app or run a command",
 *             rows: (text) => all.filter((row) => begins(row, text)).map((row) => ({ ...row, positions: [...text].map((_, index) => index) })),
 *             hint: (text, row) => row?.label,
 *             onPick: (row) => row.app ? hs.application.launchOrFocus(row.app) : row.run(),
 *             actions: () => [{ id: "copy", label: "Copy the name", icon: { symbol: "doc.on.doc" }, keys: ["⌥", "C"] }],
 *             onAction: (id, row) => hs.pasteboard.writeString(row.label),
 *         })
 *         hs.hotkey.bind(["cmd", "alt"], "space", () => launcher.show())
 *     },
 * })
 *
 * // or, to see what it can do:
 * hs.spoons.use("RichChooser", { fn: (spoon) => spoon.demo() })
 */

const chooserModule = require("./lib/chooser.js")
const { layers, onRows } = require("./lib/layers/index.js")
const { layouts } = require("./lib/layouts.js")
const { themes: ownThemes } = require("./lib/drawing/themes.js")
const { themeNames } = require("./lib/drawing/theming.js")
const themeFiles = require("./lib/drawing/host/themes.js")

module.exports = {
    /**
     * The layouts, by name: sizes, and what the panel is made of, without colours. `standard` has a header, a footer and
     * a line for each row, `compact` small rows and a frame around the search field, `large` rows of two lines with
     * large icons, `spacious` a large field and no headings, `plain` only labels and a highlight, and `grid` tiles with
     * a large icon and the label below it. Add your own; it can name another one in `extends`, and then gives only what differs:
     *
     * ```js
     * spoon.layouts.mine = { extends: "standard", width: 560, rowHeight: 36 }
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
     * - a checkbox: `checkbox`, with `{ size, radius, gap }`
     * - a button: `button`, with `{ size, height, padding, gap, space, radius, iconSize, color, fill, hover, border, borderWidth }`.
     *   `space` is the room between two buttons, and a `height` of 0 is what the line has room for. With only an
     *   icon and `radius: 99` it is round
     *
     * **`columns`** is how many rows are side by side. With more than one the list is a grid of tiles, each `rowHeight` high:
     *
     * ```js
     * // Pictures, such as screenshots
     * spoon.create({ layout: { extends: "grid", columns: 4, iconSize: 120, rowHeight: 168 }, ... })
     * ```
     *
     * - The up and down arrows go to the tile above or below, and to the last one of a line that is shorter. The left and right
     *   arrows go to the tile before or behind, also in another line, and no longer move the caret in the search field. At the
     *   ends the highlight stays, or goes on at the other end with `wrap`. Without the Accessibility permission, up and
     *   down go by one tile, and left and right move the caret
     * - A section begins a new line of tiles. A row with `enabled: false` has a line of its own, as wide as the list, so
     *   that a message such as "Searching…" can be read
     * - The layer `picked` draws a check mark in the corner of each row with `picked: true`, in the style of `badge`. Only
     *   `grid` has it; any other layout can name it in `layers`
     * - The menu of actions, and a chooser with `over`, have one column
     *
     * **`top`** is the part of the screen above the panel, such as 0.2.
     *
     * **`textDesign`** is `"default"`, `"monospaced"`, `"rounded"` or `"serif"`, for all texts but
     * that in the search field.
     *
     * **Colours** in a layout, such as the `fill` of a key cap, are names of those in the theme, or values.
     *
     * **`layers`** is what is drawn, from the bottom to the top: names of `layers`, or functions.
     *
     * **`row`** in a layout says what a row is made of. `slots` go from left to right, and exactly one
     * has `lines`, which take the room that the others leave. `behind` is drawn below them.
     *
     * - a mark in a slot: `{ text, size, weight, design, color, matched }`, `{ image, size }`, `{ keys }` or
     *   `{ badge }`. `text`, `image`, `keys` and `badge` name a field of the row, or are a function of the row
     * - `{ checkbox: "checked" }`: where the checkbox of a row goes. Without it, it is before the other slots, or in the corner of a tile
     * - `{ first: [mark, ...] }`: the first mark that has something to draw
     * - `{ lines: [[mark, ...], ...] }`: lines one below the other; an empty line is left out.
     *   With `align: "center"` they are in the middle of the whole width
     * - behind the row: `{ fill, radius }`, or `{ line }` for a line above it
     * - `gap` in a mark or slot: the room next to it
     * - `when` in a mark: `"selected"`, `"hovered"`, `"starts"` (a section), `"divides"` (a
     *   section, but not the first), or a function of the row
     *
     * **`header`** in a layout has `slots` like those of a row. The marks take their values from `title` and `logo`, and the
     * header is there when one of them has something to draw. For a layout with the logo elsewhere, leave it out here.
     *
     * **`footer`** in a layout has `slots` like those of a row, and more: `{ buttons }` for buttons. The marks take their
     * values from what the option `footer` gives, and from `title` and `logo`. With `floating: true` the footer is a
     * box over the end of the list, with `width` (0 for that of the panel), `radius`, `fill`, `border` and `borderWidth`.
     *
     * **`field`** in a layout has `slots` too, for what is beside the text of the search field. Exactly one is
     * `{ input: true }`, where the text goes. The others can use `title`, `logo` and `buttons`, which are the
     * `fieldButtons` of `create()`. Buttons can only be at the right. The logo beside the text, and only the title in the header:
     *
     * ```js
     * header: { slots: [{ lines: [[{ text: "title", size: "titleSize" }]], align: "center" }] },
     * field: { slots: [{ image: "logo", size: 20, gap: 10 }, { input: true }, { buttons: "buttons" }] }
     * ```
     *
     * **What it costs.** The panel is drawn anew at each key, each step of the highlight or the wheel, and when the
     * mouse gets to another row. On a Retina screen each text is made into a picture once and remembered, so what
     * counts is how many texts are new. Processor time of one draw, measured on an Apple M5 Pro that was busy with
     * other things, so take it as a comparison:
     *
     * - `plain`, or a layout of your own with only labels: 2 to 3 ms
     * - everything in use: `standard`, `large` and `compact` 4 to 5 ms
     * - ten rows whose labels were never shown before, as when a letter brings other rows: 12 ms
     * - free, within what one can measure: icons, a shadow, a gradient, a divider, a scroll bar, a title, a
     *   description, and a layer that has nothing to draw
     * - matched letters in each row: 1 ms; each part of a label is a text of its own
     *
     * On a screen without Retina the texts are drawn anew each time, about 0.4 ms for each: 12 ms for `plain`, and
     * 22 to 44 ms with everything in use. There it pays to begin with `plain` and to add only what you need:
     * `{ extends: "plain", row: { slots: [...] } }`.
     *
     * Opening takes 6 to 11 ms, of which Hammerspoon's own chooser needs 2. A closed chooser costs nothing but the
     * memory for up to 500 pictures of texts, about 15 MB. `npm run price` in the repository measures the draws.
     *
     * Sizes and colours in a row are values, or names of those in the layout and the theme. **`menu`** in a layout has what is
     * different in the menu of actions, and where it goes:
     *
     * - `place`: `"row"` for level with the highlighted row, but not lower than above the footer, or `"corner"` for
     *   always the lower right corner
     * - `shift`: `{ x, y }`, how far it is moved from there, to the right and down. In the layouts here
     *   20 points of it are over the right edge of the panel: `{ x: 28, y: 0 }` in most. For the corner
     *   `{ x: 16, y: 16 }` looks good, and with `{ x: 0, y: 0 }` it stays inside. It never leaves the screen at the
     *   right, and goes no further than `margin` has room in the other directions
     *
     * - `over`: what a chooser with the option `over` has besides, such as its search field. There `fieldAtEnd` puts the field
     *   below the rows, which works in each layout: the field then stays where it is, and the panel gets lower from above
     *
     * ```js
     * // Always in the corner, for one chooser
     * spoon.create({ layout: { extends: "spacious", menu: { place: "corner", shift: { x: 16, y: 16 } } }, ... })
     * ```
     * @type {Record<string, any>}
     */
    layouts,

    /**
     * The themes of our own, by name: all colours, without sizes. `Amber` is orange and gold, `Violet` has a strong
     * violet highlight, and `Graphite` is a neutral grey. Each has colours for dark and for light. Add your own here,
     * and `themes()` lists it too. It can name another one in `extends`, also one of VS Code, and then gives only what differs:
     *
     * ```js
     * spoon.ownThemes.Mint = { extends: "Graphite", colors: { dark: { accent: "#63E6BE" }, light: { accent: "#087F5B" } } }
     * ```
     *
     * **`colors`** is one set, or `{ light, dark }`: `background`, `border`, `shadow`, `field`, `text`,
     * `dim`, `hint`, `accent`, `match`, `line`, `selection`, `hover`, `keycap`, `chip`, `scrollbar`. The
     * colour of an area, such as `background` or `selection`, can be a list: a gradient from left to
     * right. For a strong highlight there are `selectedText`, `selectedDim` and `selectedMatch`: what `text`, `dim` and
     * `match` are on the highlighted row. Without them the colours stay. What is not given is that of `Graphite`.
     *
     * **`menu`** has `colors` too, for what differs in the menu of actions.
     * @type {Record<string, any>}
     */
    ownThemes,

    /**
     * The built-in layers, by name. A layer is a function that takes a context and returns the
     * elements of an `hs.canvas`. They are `panel`, `header`, `fieldBox`, `fieldSlots`, `chips`, `placeholder`,
     * `hint`, `divider`, `empty`, `headings`, `rows`, `picked`, `scrollbar` and `footer`.
     *
     * **What a layer of your own gets**, in one object:
     * - `geometry`: the frames of `panel`, `header`, `field`, `list` and `footer` on the canvas, and `rows`, those in sight,
     *   each with `row`, `index`, `frame`, `selected`, `hovered` and `starts`. What is not there is `null`
     * - `state`: `text`, `rows`, `selected` (its place in the list), `title`, `logo`, `footer` and more, to read only
     * - `look`: the sizes of the layout, and the `colors` of the theme for the appearance now
     * - `width(text, { textSize })`: the width of a text on one line
     * - `image(icon, color, size)`: the image of an icon, sharp at that size, a symbol in the colour
     *
     * An element with a `button`, a name of yours, can be clicked: `onButton` gets the name. For something on
     * some rows only, `onRows()` is shorter.
     * @type {Record<string, Function>}
     */
    layers,

    create, themes, onRows: rowLayer, demo, svg, shutdown,
}

/**
 * Makes a chooser. It is not shown yet.
 *
 * **A row** is `{ label, description, icon, section, keys, accessory, positions, enabled, checked, picked, id }`, or
 * only a text. `label` is needed; fields of your own are handed back to you. `icon` is an
 * `HSImage`, `{ app: bundleID }`, `{ file: path }`, `{ path: imageFile }` or `{ symbol: name }`.
 * A symbol has the colour of the text beside it; an `HSImage` of one is light or dark as macOS is.
 * - `description` is beside or below the label, and `accessory` a short text at the right, when there are no `keys`
 * - `keys` is a list such as `["⌘", "P"]`. They are only drawn: the hotkey is yours to make
 * - `section` begins a section where it differs from that of the row before, so keep the rows of one together
 * - `positions` are the places of the matched letters in `label`, from 0
 * - `enabled: false` makes a row grey, and it cannot be picked
 * - `checked` is `true` or `false` for a row with a checkbox. Return and a click then call `onCheck` and the chooser stays open
 * - `picked: true` puts a check mark on a tile of the layout `grid`, for rows that are chosen already
 * - `id` tells rows with the same label apart when `refresh()` keeps the highlighted one
 *
 * **What it shows:**
 * - `rows(text)`: the rows, or a promise of them; an answer for an older text is dropped. It is asked when the
 *   chooser opens and at each change of the text. A list that never changes works too
 * - `layout`: the sizes and the parts, as the name of one of `layouts` or an object; `standard` by default
 * - `theme`: the colours, `Amber` by default. It is the name of one of `themes()`, the path of a theme file for VS Code,
 *   `{ dark, light }` with one for each, or an object as in `ownThemes`
 * - `appearance`: `"light"` or `"dark"`, in place of that of macOS
 * - `layers`: more layers, drawn on top
 * - `logo`: an icon in the header, given like that of a row
 * - `title`, `placeholder`, and `empty`, the message when there are no rows
 * - `hint(text, row)`: the whole text that Tab would complete it to. It shows when it begins with what is typed
 * - `takesTab`: with false, the completion is only drawn, for whoever has Tab as a hotkey already. `setText()` then completes it
 * - `rowKeys`: with true, the first ten rows show ⌘1 to ⌘9 and ⌘0, in a layout that shows `keys`, and in place of their own. Such a key picks the row as Return does,
 *   without modifiers. Left out, the keys work too, but are not shown, and `onPick` gets `["cmd"]` as with ⌘Return. With false
 *   the chooser does not take them as hotkeys, for whoever has them already
 * - `chips(text)`: `{ from, to, color }` for each part of the text to tint. `to` is the place behind it, and `color` can be left out
 * - `footer(row)`: `{ text, buttons: [{ id, label, icon, keys }] }`, or that object itself when it never changes. Keys with ⌘, ⌥ or ⌃, and function
 *   keys, run their button while the chooser is open. Others, such as `["↩"]`, are only drawn
 * - `fieldButtons`: a list of such buttons beside the search field, for a layout that has a place for them in
 *   `field`. They stay the same while the chooser is open
 * - `actions(row)`: `{ id, label, icon, keys, section, enabled }` for each action on the highlighted
 *   row. ⌘K, or a button that is added to the footer, opens them as a small menu. Escape, typing or
 *   a click elsewhere closes it. The `keys` of an action run it without the menu too
 * - `actionsButton`: `{ label, keys }` in place of "Actions" and ⌘K. An empty list is no key
 * - `screen()`: the `HSScreen` to open on
 * - `over`: a chooser that is open. This one opens over it as a small panel, where the menu of actions would be, with a
 *   search field of its own; `menu` in the layout has its look. The other one stays behind it, only drawn, and goes away with it
 *
 * **How it behaves:**
 * - `wrap`: with true, the arrow keys go on from the last row to the first, and back. Needs the
 *   Accessibility permission
 * - `stayOpenWhenEmpty`: with false, Return closes the chooser when there are no rows, or none yet.
 *   By default it stays open
 * - `scrollSpeed`: the points to scroll for a line of the mouse wheel, 10 by default
 *
 * **What it calls:**
 * - `onPick(row, modifiers)`: Return or a click. `modifiers` is a list of `"cmd"`, `"alt"`, `"ctrl"` and `"shift"`, those
 *   held down. The chooser is closed already
 * - `onCheck(row, checked)`: Return or a click on a row with a checkbox, and whether it is ticked now. The chooser stays open and asks
 *   for the rows again, so you keep the tick: `row.checked = checked`. With ⌘, ⌥, ⌃ or ⇧ held, such a row is picked like any other, and
 *   `onPick` can go on with all that are ticked
 * - `onAction(id, row)`: an action, by the menu or its keys. The chooser is closed already. An action without an `id` is known by its label
 * - `onButton(id, row)`: a button. The chooser stays open
 * - `onHighlight(row)`: another row is highlighted, the first one too; null when there is none
 * - `onDismiss()`: it was closed by Escape, by a click elsewhere, or because another chooser opened
 *
 * **What it gives back**, to steer it with:
 * - `show(text)` opens it, with a text in the field if you give one. Another chooser that is open closes first; when
 *   this one is open already, nothing happens
 * - `hide()` closes it and calls nothing
 * - `refresh()` asks for the rows again and keeps the highlighted one, for rows that change while it is open
 * - `setText(text)` puts a text in the field, as if it was typed
 * - `select(index)` highlights a row
 * - `text`, `selected` (the highlighted row, or null) and `isVisible` tell how it is now
 *
 * A list to choose several from. Return ticks, and ⌘Return takes them:
 *
 * ```js
 * const cities = ["Rome", "Oslo", "Lima"].map((label) => ({ label, checked: false }))
 * spoon.create({
 *     rows: (text) => cities.filter(({ label }) => label.toLowerCase().includes(text.toLowerCase())),
 *     footer: () => ({ text: `${cities.filter(({ checked }) => checked).length} selected`, buttons: [{ id: "tick", label: "Select", keys: ["↩"] }, { id: "done", label: "Done", keys: ["⌘↩"] }] }),
 *     onCheck: (row, checked) => { row.checked = checked },
 *     onPick: () => hs.alert.show(cities.filter(({ checked }) => checked).map(({ label }) => label).join(", ")),
 * }).show()
 * ```
 *
 * A second list for a row, with a search. Escape goes back to the first one:
 *
 * ```js
 * const list = spoon.create({ rows: ["Rome", "Oslo"], onPick: (row) => hs.alert.show(row.label) })
 * const more = spoon.create({
 *     over: list, placeholder: "What to do",
 *     rows: (text) => ["Copy", "Share", "Delete"].filter((one) => one.toLowerCase().includes(text.toLowerCase())),
 *     onDismiss: () => list.show(),
 * })
 * ```
 *
 * An unknown option throws. A callback or layer that throws later is named in the console, and the
 * rest goes on.
 * @param {Record<string, any>} options What it shows and what it calls
 * @returns {ReturnType<typeof chooserModule.create>} The chooser: `show(text)`, `hide()`, `refresh()`, `setText(text)`, `select(index)`, `text`, `selected` and `isVisible`
 */
function create(options) {
    return chooserModule.create(options)
}

/**
 * Makes a layer that draws on some rows, for the option `layers` or a layout.
 *
 * ```js
 * // A bar at the left of each row that has `isNew`, a field of your own
 * const news = spoon.onRows((row) => row.isNew, ({ frame }, { look }) => [
 *     { type: "rectangle", action: "fill", fillColor: look.colors.accent, frame: { x: frame.x + 2, y: frame.y + 10, w: 3, h: frame.h - 20 } },
 * ])
 * const chooser = spoon.create({ layers: [news], rows: [{ label: "Fresh", isNew: true }, "Old"] })
 * ```
 * @param {(row: any, index: number) => boolean} where Which rows
 * @param {(place: any, context: any) => any[]} draw Returns the canvas elements for one row. `place` has `row`, `index`, `frame`, `selected`, `hovered` and `starts`
 * @returns {Function} The layer
 */
function rowLayer(where, draw) {
    return onRows(where, draw)
}

/**
 * Opens a chooser with made-up rows.
 *
 * ```js
 * spoon.demo({ layout: "large", theme: "Violet" })
 * ```
 * @param {Record<string, any>} [options] Options of `create()`, put over those of the demo
 * @returns {ReturnType<typeof chooserModule.create>} The chooser
 */
function demo(options = {}) {
    return create(withDemo(options)).show()
}

/** The options over those of the demo. A name alone is left as it is, so that it is named as a mistake. */
const withDemo = (options) => typeof options === "object" ? { ...require("./lib/demo.js").options, ...options } : options

/**
 * The names for the option `theme`: those of `ownThemes`, with the type `"both"`, then the themes for VS Code that are on this
 * Mac. These are the ones of VS Code itself and of the extensions in `~/.vscode/extensions`, by the name that VS Code shows.
 *
 * Such a theme is dark or light, and stays the same when macOS changes, unless you give two: `{ dark: "Dark Modern", light:
 * "Light Modern" }`. A colour that it does not have is mixed from its others, and a text that could hardly be read
 * gets another colour of the theme, or white or black. An unknown name throws, and says which there are. Each
 * theme is read once, so reload your config after a change to its file.
 * @returns {{ name: string, type: "both" | "dark" | "light" }[]}
 */
function themes() {
    return themeNames(themeFiles)
}

/**
 * Writes a panel as an SVG, for a web page or a preview in your settings: a text in place of a picture, sharp at any size.
 * It opens nothing: no window, no keys, and a chooser that is open stays.
 *
 * ```js
 * const text = spoon.svg({ label: "A search for notes", rows: ["Notes", "Notion"], steps: [{ text: "" }, { text: "no", seconds: 3 }] })
 * // as it is on the screen, as the address of an image:
 * const address = `data:image/svg+xml,${encodeURIComponent(spoon.svg({ theme: "Violet", appearance: "light", realIcons: true, shadow: true }))}`
 * ```
 *
 * It is the panel as it opens, without the menu of actions. Rows and all else are made up, as in `demo()`, unless you give your own.
 * The rows have to be there at once: a promise throws, and so does a mistake in the layout or the theme. A large list is cut as in a chooser.
 *
 * It takes the options of `create()`, put over those of the demo, and:
 * - `text`: what is typed in the search field
 * - `realIcons`: with true, the icons of macOS in place of plain ones. Each has up to 100 KB, and those of apps belong to their makers, so this is for a preview on your Mac
 * - `shadow`: with true, the shadow of the panel, and the room that it needs
 * - `over`: the options of a list below this one, which is then the small panel over it. They are put over those of this one
 * - `caret`: with false, no caret blinks in the search field, such as for a page with many of them
 * - `steps`: a list of options that are put over the others, shown one after the other without end, each for its `seconds`, or 1. `press` is the key that is pressed next, such as `↩`, and stands below the panel. Who has less motion set in macOS sees the last one
 * - `selected`: the index of the highlighted row
 * - `label`: what the picture shows, for those who cannot see it
 * - `drawing(icon)`: the drawing of an icon as `{ path, size }`, a path of SVG in a square with this side, as `{ text }`, such as an emoji, or as `{ image }`, a `data:` address. Without one, a symbol is a ring, and an app or a file a coloured tile with its first letter
 *
 * Without `appearance` it has both, light and dark, and shows the one of the reader. Widths come from a table of macOS's
 * font, so in a script in Node it works without Hammerspoon: `require("RichChooser.spoon2/lib/svg.js").draw(options)`,
 * there without the rows of the demo and the themes of VS Code.
 * @param {Record<string, any>} [options]
 * @returns {string} The text of the file
 */
function svg(options = {}) {
    const given = withDemo(options)
    if (typeof given !== "object") return require("./lib/svg.js").draw(given, themeFiles)
    const { realIcons = false, ...rest } = given
    return require("./lib/svg.js").draw({ ...rest, ...(realIcons ? { drawing: require("./lib/icondata.js").drawing } : {}) }, themeFiles)
}

/**
 * Closes every chooser. Called by Hammerspoon 2 when your config is reloaded or it quits.
 */
function shutdown() {
    chooserModule.closeAll()
}
