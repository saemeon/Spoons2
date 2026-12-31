# Scope of the elements

Status, 2026-12-31: the owner chose both steps, and they are built (CanvasElements 0.2.0). Asked by the owner: rescan mpltablekit, look at other Spoons and at other tools, so that the set is useful and complete.

Sources: `mpltablekit` read here; two research agents read 13 drawing tools and about 45 Hammerspoon projects online. Their claims are [U] unless "checked" stands beside them. The counts are minimum counts from a sample that was chosen by search.

## What was found
- No published library of ready-made elements for `hs.canvas` was found, for Hammerspoon 1 or 2. Good ones sit in personal configs. The nearest that is offered is hammerspoon-layout, for Hammerspoon 1: it arranges, and has no elements.
- The tools agree on arranging, not on shapes: a row or a column is in 7 of 13, padding in 6, a box as large as its content in 4.
- What Hammerspoon projects draw: a panel with text in nearly all of 45, a progress or level bar in 13, short messages, cheat sheets and status dots in 7 each, a separator in 6, a key cap in 5, a ring in 4.
- mpltablekit has the same three ideas: content that knows its size, packers for a row and a column, and bars for values.

## Checked in our code and in the source of Hammerspoon 2.0.1
- RichChooser has a row of its own (`beside`), and adds up the widths in `button` by hand. KeyPanel has a fixed grid and needs none.
- No element measures its own text. RichChooser works around that in three places (its review of 2026-12-31 in `design-core.md`, on its branch).
- `minimumTextSize` takes no width. So a text that wraps needs its line breaks found by us.
- `nameOf` is the same in RichChooser and KeyPanel, and `drawOne` nearly so.

## Chosen
| Step | What | Where | Why |
| --- | --- | --- | --- |
| 1 | `line` becomes `text`, and is as wide as its text when no width is given | core | in five drawing tools a line is a stroke; RichChooser needs the measuring |
| 1 | `row(things, { gap, align })` and `column(...)` | core | RichChooser has the one; cards, messages and cheat sheets are made of both |
| 1 | `framed` takes an object in place of a size, with `padding` | core | a box as large as its content, without a new name |
| 2 | `bar(value, size, style)`, `value` from 0 to 1 | CanvasElements only | drawn most of all that we lack; no Spoon here needs it yet |
| 2 | recipes in the documentation: dot, separator, message, cheat sheet | CanvasElements only | each is a few lines with step 1 |

A row arranges things inside one object. Where the object goes, and when it moves, stays with the Spoon, so the rule of the core holds.

**Later, when somebody needs it:** text on several lines, a ring or arc, an open line, a fixed width for a row with the rest between its things, a box with a pointer.

**Left out:** a grid or flexbox (rows in columns are enough for small panels), more shapes (`outline` draws them), spinners (they move), toggles and sliders (they need the mouse), themes, and all that is for diagram editors.

**For the core, apart from this:** `nameOf` and `drawOne` of the two Spoons can move into it. With a text that measures itself, RichChooser may need fewer of the helpers in `shapes.js`; decide after step 1 which become public.

## Good ideas to keep in mind
- A bar gets a share and a colour, and knows no units. Its track shows at zero too.
- A text with a fixed width keeps changing numbers from moving what stands beside them.
- The radius inside a box is the outer radius less the gap.
- Projects without a licence are for ideas only. No code is taken from any.
