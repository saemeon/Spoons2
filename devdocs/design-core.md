# Proposal: a generic core for RichChooser

Status, 2026-12-31: option B accepted (owner). Step 1, the rows, is built in 0.4.0. Step 2, header and footer, is open. The names in use are in the documentation of `looks` in `init.js`.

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
2. Met. `spotlight` is data only.
3. Close: 18.1 and 18.3 ms in two runs that nobody disturbed, against 17.7 ms in one run before. That is within what one run varies.

The price: `list.js`, `rows.js` and `marks.js` have 200 lines together, before `list.js` had 114. Another 55 check the description. The gain is in the next look, not in less code.

## What not to take over
- Chained verbs on a selection. A table is drawn once, a chooser again at each key, so a description that is data fits better than calls.
- Several back ends.
