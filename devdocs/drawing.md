# The shared core: drawing/

What the Spoons draw with. Read this before you write a Spoon that draws, or change how one looks. The source is `drawing/` in this repository. Each Spoon that uses it has a copy in its `lib/drawing/`, since a Spoon is installed alone.

RichChooser, KeyPanel, ScreenEffects and VoiceInput use it, each with its own copy. The Spoon CanvasElements offers it to other people: `init.js` passes on what the entry has for drawing (not `chain`, `layoutsOf`, `merge` and `createGuard`) and documents it, `lib/check.js` names a wrong setting, `lib/stage.js` has `show`, `lib/bar.js` the bar, which no Spoon here needs, and `lib/gallery.js` is what `demo()` shows. No Spoon here needs it.

## What it offers
`index.js` is the entry. It has all that is meant to be used from outside; what is not in it is an inner helper and can change.

| Name | For |
| --- | --- |
| `flat`, `whole`, `changes`, `matrix` | drawing an object, and moving it |
| `framed`, `text`, `icon`, `keycap`, `FAINT` | ready-made elements |
| `row`, `column` | putting objects side by side, or one below the other |
| `chain`, `layoutsOf`, `merge` | layouts and themes that extend each other |
| `createGuard` | keeping a mistake to the part it is in |
| `imageOf`, `createThings` | what needs Hammerspoon: the image of an icon, and the canvases for `whole` |

The Spoons here require the single files, so that their pure parts do not load those that touch `hs`. They also use `shapes.js`, `layers.js` and the files for themes. These are for the Spoons here and not for other people, so they can change, together with the Spoons.

## What is in it
| File | Has |
| --- | --- |
| `index.js` | the entry |
| `objects.js` | the format of an object, and its two ways of drawing |
| `elements.js` | ready-made objects: `framed`, `text`, `icon`, `keycap`, and `row` and `column` |
| `shapes.js` | frames, and the canvas elements of a rectangle and a text |
| `looks.js` | `chain`, `layoutsOf` and `merge`: how one layout or theme extends another |
| `themes.js` | the colours of our own themes: Amber, Violet and Graphite |
| `vscode.js` | makes a theme from one for VS Code: finds it, reads it, chooses colours that can be read |
| `theming.js` | `colorsOf` and `themeNames`: a theme by its name or as an object, and the list of all |
| `layers.js` | what a look's layers have in common: their names, finding one, checking what it draws, and the colours on the highlight |
| `report.js` | `createGuard(spoon)`: keeps a mistake to the part it is in, and names it once |
| `host/icons.js` | the image of an icon, a symbol in a colour, and a large copy in ordinary colours |
| `host/themes.js` | the files of the themes for VS Code |
| `host/things.js` | the canvases of objects that are drawn as a whole |

## Rules
- It says what an object is. It never decides where something goes or when it moves; each Spoon does. `row` and `column` place things only inside one object.
- It knows none of the Spoons. `objects.js` knows none of the ready-made elements.
- Only `host/` touches `hs`, and its files require nothing.
- A theme has the same names of colours for all Spoons. What only one of them has, it makes from these, as KeyPanel does for its tiles.
- Only the Spoons with themes get the files for them: `THEMED` and `THEMES` in `tools/copy-drawing.js`.
- Something enters when a second Spoon needs it, or when a Spoon cannot be built cleanly without it. Until then it stays in the one Spoon, as `button` in RichChooser's `layers/composed.js` does.

`tests/drawing/` checks the second and the third, and that the copies are equal to the source.

## An object
A list of layers from the back to the front, in its own coordinates, with its size:

```js
{ w: 40, h: 20, layers: [
    { box: { x: 0, y: 0, w: 40, h: 20 }, radius: 4, fill: "#333333" },
    { text: "Hi", frame: { x: 0, y: 0, w: 40, h: 20 }, size: 12, color: "#FFFFFF" },
] }
```

| Layer | Has |
| --- | --- |
| `box` | a frame, `radius`, `fill` (a colour, or a list for a gradient), `border`, `borderWidth`, `shadow` |
| `outline` | points or curves, `fill`, `border`, `borderWidth`, `shadow` |
| `text` | `frame`, `size`, `color`, `align`, `font` |
| `image` | `frame`, `alpha` |
| `object` | another object, at `x` and `y` |

**Two ways to draw it**
- `flat(object, at)` gives canvas elements to put among others. `at` is a place, or a matrix that can be animated.
- `whole(object, canvas, matrix)` gives one element that shows a canvas of its own. Use it for a thing that moves, or needs one shadow around all its layers. It fades as one only with a shadow; without one, each layer fades by itself. `createThings()` makes these canvases. Who made them calls `destroy()`, after the canvas that shows them is gone.

`changes(before, after)` gives what differs, for an outline that waves. ScreenEffects has a third way, in its `player.js`: it draws an object once and moves the picture, since 30 signs that move as `flat` or `whole` hold Hammerspoon up. A nested canvas is drawn anew only when the canvas around it changes. `show` of CanvasElements uses `whole` for an object with a shadow; the numbers of the trial are in `design-core.md`.

## Use an element
A ready-made element takes its size and its look, and gives an object. The Spoon says where it goes:

```js
const { flat, framed, keycap } = require("./drawing/index.js")

const elements = [
    ...flat(framed(frame, { fill: "#212121", radius: 14, border: "#555555", borderWidth: 1.5 }), frame),
    ...flat(keycap("K", { size: 11, height: 18, padding: 5, radius: 4, fill: "#FFFFFF1C", color: "#FFFFFF" }, width), { x: 20, y: 10 }),
]
```

- `framed(content, style)`: a panel with its shadow, a tile, a highlight, the frame around a field. `content` is a size, or an object that it goes around, with `padding`
- `text(value, style, width)`: one line of text, as wide as it needs. With a `w` in the style it has that width, and is cut off where it does not fit
- `row(things, { gap, align })` and `column(things, { gap, align })`: one object made of others. `align` is `"start"`, `"center"` or `"end"`; a row has its things in the middle without it, a column at the left
- `icon(image, size, alpha)`; `FAINT` is for one that cannot be used now
- `keycap(text, style, width)`: a key cap, or any short text in a box, such as a badge. `width` measures a text; with a `w` in the style nothing is measured

## Change or add something
1. Change the source in `drawing/`, never a copy. Each copy says so in its first line.
2. If others may use it, add it to `drawing/index.js`, to the table above, and with its documentation to `CanvasElements.spoon2/init.js`; a ready-made element also to its gallery, and new settings to `lib/check.js`. The tests fail when one is missing.
3. Run `npm run drawing`, which makes the copies. `npm run drawing:check` only says which are out of date.
4. Add a test in `tests/drawing/`, and run `npm run build`.
5. Look at every Spoon that has a copy, and raise its version. A change here changes all of them.

For a Spoon that starts to use it, add its name to `USERS` in `tools/copy-drawing.js`.
