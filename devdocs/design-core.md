# Proposal: a generic core for RichChooser

Status, 2026-12-31: option B accepted (owner). Step 1, the rows, is built in 0.4.0. Step 2, the footer and the field line, is built in 0.12.0, and the header in 0.13.0. The names in use are in the documentation of `layouts` in `init.js`.

## What mpltablekit does
Its model is one sentence: select cells, then say what happens to them (`t.loc[...].shade().outline()`).
- **Selection:** the many ways to select all give the same thing, a set of cells with boxes.
- **Verb or layer:** it only sees boxes. It does not know how they were selected.
- **Size request:** content tells the size it needs, and the layout makes room for it.
- **Theme:** a set of values, no code.

So n ways to select and m things to draw give n x m results from n + m pieces.

## What RichChooser has today
| mpltablekit | RichChooser |
| --- | --- |
| selection | half: `onRows(where, draw)` for rows. Header, field and footer each have code of their own |
| verb | none: each layer selects, places and draws in one function |
| size request | none: `labelEnd` in `list.js` knows keys, section names and short texts by name |
| theme | yes: a look is data. But a new kind of row needs a new layer |

The logo shows the price: one option needed changes in six files of `lib/`.

## The core
Four ideas, all plain data:

1. **Part:** the panel is a list of parts from top to bottom, such as `["header", "field", "list", "footer"]`. A part has a height and a box.
2. **Slot:** a part or a row is divided into slots from left to right, in one or more lines. A slot takes the size of its content, or the rest.
3. **Mark:** what is drawn in a box: `text`, `image`, `fill`, `line`, `keys`. It tells its size. It does not know where it is.
4. **Target:** which boxes a mark is for: a part, a slot, or rows by state (`selected`, `hovered`, `first in section`) or by a function.

A look could then say (names are open):

```js
row: { height: 40, slots: [
    { image: "icon", size: 20 },
    { text: "label", size: 14, matched: true },
    { text: "description", color: "dim", rest: true },
    { first: [{ keys: "keys" }, { text: "accessory" }] },
] },
marks: [
    { on: "row", when: "selected", fill: "selection", radius: 8 },
    { on: "row", when: "starts", line: "above" },
]
```

What stays: `model.js`, `host/`, `report.js`, `options.js`, the public options, and functions as layers for everything the data cannot say.

## Options
| | What | Effort | Risk | What comes out of it |
| --- | --- | --- | --- | --- |
| A | leave it | none | none | each new thing needs its own code, as the logo did |
| B | slots and marks for rows, header and footer; parts stay in their order | medium: `layers/` is written anew, `geometry.js` grows | low: the two looks must give the same canvas elements as before | rows with two lines, a logo or a badge anywhere, looks for Alfred and Spotlight as data |
| C | B, and parts as data, side by side too | large | medium: highlight and scrolling need rules for a grid | a detail pane, a grid of tiles |

Proposed: B, built so that C stays possible. C only when a real use needs it.

## How we know that it works
1. The canvas elements of both looks, light and dark, are recorded before the change and are the same after it.
2. A Spotlight look with rows of two lines is written as data only, without a new line in `lib/layers/`.
3. Opening does not get slower than 17.7 ms (30 rows, median of 9).

If 2 fails, the core is not generic enough, and we stop there.

## Result of step 1
1. Met. 8000 random panels in both looks, light and dark, with 339 536 elements: none differs from 0.3.0. An error of one point, put in on purpose, was found in 6484 of them. Only the order of elements that do not overlap changed. Images of size 0 are no longer made.
2. Met. This look is data only. It is called `large` now.
3. Close: 18.1 and 18.3 ms in two runs that nobody disturbed, against 17.7 ms in one run before. That is within what one run varies.

The price: `list.js`, `rows.js` and `marks.js` have 200 lines together, before `list.js` had 114. Another 55 check the description. The gain is in the next look, not in less code.

## What not to take over
- Chained verbs on a selection. A table is drawn once, a chooser again at each key, so a description that is data fits better than calls.
- Several back ends.

## Step 2: elements with settings (proposal, 2026-12-31)
Asked by the owner, with two pictures of a launcher: buttons, key caps and badges should be elements with settings, not one setting of the look for each detail.

**An element** is a mark with a box around it. All have the same box settings: `fill`, `border`, `borderWidth`, `radius`, `padding`, `height`. A look names its elements once, and marks use them:

```js
elements: {
    keycap: { fill: null, border: "dim", borderWidth: 1, radius: 5, height: 18 },
    badge: { fill: "chip", radius: 99, padding: 8, height: 16 },
    button: { fill: null, hover: "hover", radius: 6, padding: 6 },
},
row: { slots: [..., { text: "badge", size: 11, color: "accent", box: "badge" }] },
```

| Seen in the pictures | Now | With |
| --- | --- | --- |
| key caps with an outline and no fill | fill and radius only | `elements.keycap` |
| a badge such as "Pro" in a row | no | a text mark with `box: "badge"` |
| several things at the right of a row | only the first that is there | more than one slot at the right, which works already |
| a round button with an icon | no | `elements.button` and an image mark |
| logo and a button in the line of the search field | logo only in the header | slots at the left and right of the field |
| buttons in a floating capsule above the list | no | footer as slots, `floating: true`, with a box of its own |
| the name of the row above its actions | no | a heading in the menu: `headingHeight` in `menu`, which works already |
| a search field in the menu | no | not part of this: a question of its own in the roadmap |
| glass behind the panel | no | not possible: `hs.canvas` has none |

Both steps are built: 2a in 0.9.0, 2b in 0.12.0. The names in use are in the documentation of `layouts` in `init.js`.

| Step | What | Effort | Risk |
| --- | --- | --- | --- |
| 2a | box settings for key caps, buttons and badges | small | low |
| 2b | footer and field line as slots, floating footer | medium: the native field moves when something is at its left | medium |

`keycap` in a look and `fieldRadius` would move into `elements`. Nobody uses them yet. The test stays the same: the three looks draw the same as before, and a look like the one in the pictures is data only.

## The object format (trial, 2026-12-31)
The trial became the shared core on the same day. What is in it now, and how to use it, is in `drawing.md`; names and places below are those of the trial.

**An object** is `{ w, h, layers, shadow }`. Its layers go from the back to the front, in its own coordinates. It does not know where it goes or how it moves.

| Layer | Has |
| --- | --- |
| `box` | a frame, `radius`, `fill`, `border`, `borderWidth` |
| `outline` | points or curves, `fill`, `border`, `borderWidth` |
| `text` | `frame`, `size`, `color`, `align`, `font` |
| `image` | `frame` |

**Two ways to draw it**
- `flat(object, at)`: elements among the others of a canvas. `at` is a place, or a matrix that can be animated.
- `whole(object, canvas, matrix)`: one element that shows a canvas of its own. It can have one shadow for all layers. `changes(before, after)` gives what differs, for an outline that waves.

`shaded` puts a dark copy of the shapes below.

**An object can hold objects**: a layer `{ object, x, y }`. When drawn, their layers are taken in at their place, so one matrix moves all.

**Ready-made elements** are in `lib/layers/elements.js`, on top of the format, which knows none of them (a test checks that). Each is a function that gives an object:
- `label(text, style, width)`: a key cap or a badge
- `beside(objects, gap)`
- `button(text, keys, style, width)`: a text and key caps in a box. With the settings of today's look it gives the same canvas elements as the footer's own code, with and without keys. The footer still uses its own code.

**To know** (read in the app's source)
- A nested canvas is drawn anew only when the canvas around it changes.
- Without a shadow, `canvasAlpha` fades each layer on its own, so what is behind shows through. With one, the object fades as one.
- Whoever made the nested canvases destroys them, after the canvas that shows them: `createThings().destroy()`.

### Elements that the Spoons have in common
From the code in main on 2026-12-31; VoiceInput draws with the shared core since 0.2.0. "Nearly" means that a setting or a detail differs.

| Element | RichChooser | KeyPanel | VoiceInput | ScreenEffects |
| --- | --- | --- | --- | --- |
| Panel box: fill, border, radius, shadow | `panel` | `panel`, nearly: fixed border width and shadow colour | the box | no |
| Framed box: highlight, tile, search box | `selection`, `hover`, `fieldBox` | `tiles`, `selection` | no | the board of a sign, as an outline |
| Key cap | `keys` | `keys`, nearly: fixed size, bold letter | no | no |
| Text line, cut at its end | everywhere | title, lines, labels | nearly: cut at its beginning | no |
| Icon, fainter when not enabled | rows, logo | `icons`, `marks` | no | no |
| Icon with a label and a description | a row, by slots | a tile, by fixed places | dot and text, nearly | no |
| Text in a box: badge, sign | `badge` of this trial | no | no | signs and the cloth, nearly: 27 to 59 points, an outline as the box |
| Button | footer | no | no | no |
| Emoji as a picture, so that it moves without stalls | no | no | no | falling emoji, things that are held |

By the rule that something enters when a second Spoon needs it: panel box, framed box, key cap, text line and icon. The badge is close, the button and the emoji have one user each.

The format lacks for these: a faint image (`imageAlpha`), and a text that is cut at its beginning. A dot is a box with a large radius.

### Result on the screen
`node tests/trial/run.js` on the MacBook's screen, 2.5 s for each way, one run, with other programs busy (load 13). A timer of 20 ms shows how long Hammerspoon was held up; that is not the frame rate. Processor: 100 % is one core.

| | Signs | Median | Longest | Over 50 ms | Processor |
| --- | --- | --- | --- | --- | --- |
| Nothing moves | 0 | 20 ms | 22 ms | 0 | 1 % |
| Flat, no shadow | 1 | 20 ms | 24 ms | 0 | 55 % |
| Flat, dark copy | 1 | 20 ms | 27 ms | 0 | 73 % |
| Whole, no shadow | 1 | 20 ms | 207 ms | 2 | 66 % |
| Whole, one shadow | 1 | 23 ms | 40 ms | 0 | 57 % |
| Flat, no shadow | 30 | 35 ms | 78 ms | 13 | 190 % |
| Flat, dark copy | 30 | 39 ms | 67 ms | 12 | 187 % |
| Whole, no shadow | 30 | 45 ms | 82 ms | 21 | 137 % |
| Whole, one shadow | 30 | 39 ms | 73 ms | 16 | 157 % |
| Flat, waves | 30 | 39 ms | 59 ms | 12 | 188 % |
| Whole, one shadow, waves | 30 | 41 ms | 66 ms | 8 | 177 % |

- One format suits both: key cap, badge, button, sign and waving sign are drawn from it.
- A shadow costs no more than what one run varies. The 30 signs stall without a shadow too. A guess: it is their moving texts, as ScreenEffects found with emoji. To be tried with signs drawn once as pictures.
- The 207 ms with one sign came once; its cause is not known.
- The two ways to fade look as described above.

## Review, 2026-12-31
Asked by the owner after the slots were built: does the core work, and which hacks exist because it is not right?

**It works.** The slots of the footer and the field needed no change in `drawing/`, and 8000 random panels are drawn as before. One draw takes 0.14 ms outside Hammerspoon. So nothing below is about speed.

**Because a part of the design is missing**

| | What | Where | What would be right |
| --- | --- | --- | --- |
| 1 | A mark builds its object to say its width, throws it away, and builds it again to draw it: 46 key caps for 23 on the screen. With slots beside the field, their objects are built five times | `layers/marks.js`, `field.js` | A mark gives an object, once. `drawing/` has objects that know their size already; marks came before them |
| 2 | Three places keep a text from losing its last letter: `+ 1` twice, and a frame that begins at the row | `marks.js`, `composed.js`, `slots.js` | One element that measures its text, with the spare point in it. `line` only takes a size |
| 3 | The header is not made of slots. So `hasLogo` searches the look for a logo that is somewhere else | `geometry.js`, `panel.js` | The header as slots, with a middle that is centred |
| 4 | `nameOf` and most of `drawOne` are the same in RichChooser and KeyPanel | both `layers/index.js` | In the core, by its own rule: a second Spoon needs it |
| 5 | RichChooser uses `box`, `inset`, `fill`, `lineHeight` and `oneLine` of `shapes.js`, which `index.js` calls inner helpers | nine of its files in `layers/` | Name them as public, or draw plain areas with `framed` |

**Looks odd, but is fine**
- A floating footer is asked about in several places of `geometry.js`, mostly through `cover`. Parts as data (option C) would not make it less.
- A button marks its first element as the area to click. Only RichChooser clicks on objects; KeyPanel finds tiles by their place.
- The copies in each Spoon: the price of Spoons that are installed alone.

**Hacks because of `hs.chooser`, not the core.** All but the last two are in `host/field.js`: the room of the magnifying glass read off pictures, the 1 point of the line below, a posted right arrow, the highlight put back at every change, an empty row that cannot be picked. The last two: no buttons at the left of the text and 16 points of room at its right (`field.js`, `rowcheck.js`), and event taps for the arrow keys at the ends (`host/keys.js`).

**If Hammerspoon had a text field in `hs.canvas`**: `host/field.js` would be written anew behind the same functions (`place`, `setRows`, `setText`, `highlight`, `pick`, `show`, `hide`), and the hacks above would go. New code would be needed for the arrow keys, Return, Escape and closing on a click elsewhere, which `hs.chooser` does now. Not checked: whether such a field could take the keyboard without activating Hammerspoon, and work with input methods. Without both it would be worse than now.

| Step | What | Effort | Risk |
| --- | --- | --- | --- |
| 1 | A mark gives an object, once (rows 1 and 2) | medium: `marks.js`, `slots.js`, `composed.js` | low: the comparison of 8000 panels shows any change |
| 2 | The header as slots (row 3) | small | low |
| 3 | The shared part of `compose`, and which helpers are public (rows 4 and 5) | small | low, but it touches `drawing/` and KeyPanel |

Steps 1 and 2 are built in 0.13.0 (owner's yes). Rows 1 to 3 of the first table describe 0.12. Step 3 is built too (owner's yes, 2026-12-31): `drawing/layers.js` has what both `compose` share, and `drawing.md` says that `shapes.js` is for the Spoons here. The tint of symbols moved to `drawing/host/icons.js`, since RichChooser needs it as well.

**A mark now** is made once into a piece `{ w, h, draw(frame) }`. It is not a plain object of `drawing/`, since a text is cut to the room it finds and a button carries its id. `label` in `composed.js` is the only place that knows the point to spare. The line of the field is worked out once for all layers.
