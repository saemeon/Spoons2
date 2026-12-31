# Log

## [2026-12-31] decision | A collection beside CommandLayer
RichChooser is a part, CommandLayer a product. So this repository is a collection, as cmsj/Spoons2 is, and CommandLayer keeps its name, website and install address. CommandLayer will ship a copy of RichChooser and record its commit.

## [2026-12-31] decision | The Hammerspoon Chooser as the text field, a canvas for the rest
A field of our own would lose input methods, the caret and the keyboard without activating Hammerspoon. A web page opens in about twice the time (CommandLayer's log, 2026-12-29). Revisit if `hs.canvas` gets a text field.

## [2026-12-31] done | RichChooser 0.1.0
Tried on the MacBook's screen in Hammerspoon 2.0.1 with posted keys and clicks: typing, tab for the completion, arrows, page down (nine rows), the wheel, a click on a row, return, escape. The app in front stayed in front. `demo()` returned after 34 to 66 ms, four openings; when the screen has drawn is not measured.
Found on the way: single matched letters were not drawn, and the page keys moved by one row. Both have a test.
One of the clicks closed the chooser instead of picking. It did not happen again in two more tries; the cause is not known. (Very likely found, see below.)

## [2026-12-31] decision | RichChooser is split into parts that fail on their own
Pure parts in `lib/`, one file for each piece of Hammerspoon in `lib/host/`, and `lib/chooser.js` connects them (`devdocs/design.md`). A callback or a layer that fails is named once in the console and left out; the rest goes on.

## [2026-12-31] decision | Only one RichChooser is open
Opening another one dismisses the first, before it takes any keys. The first would lose the keyboard anyway, but until then it held Tab, and the second one did not get it.

## [2026-12-31] finding | The click that closed the chooser was very likely a mistake in the test
The first test called `leftClick({ x, y })`, but the function takes `leftClick(x, y)`. This corrects "the cause is not known" above.

## [2026-12-31] finding | The scroll wheel event counts lines, not points
`scrollingDeltaY` reads the line field of the event. `lib/host/wheel.js` takes a line for 10 points.

## [2026-12-31] finding | `scrollWheel()` scrolls down with negative numbers
Its documentation says that positive is down.

## [2026-12-31] finding | The template's `tools/build.js` kept old declarations
It did not rebuild the declarations of a changed file. Fixed here with a test. Worth reporting to Hammerspoon/Spoons2Template; nothing is posted.

## [2026-12-31] done | RichChooser 0.2.0
Found by comparing the stand-in with `HSChooser.swift`; each has a test that failed first:
- a given text was selected, so the next key replaced it
- after `setText()` with late rows, Return picked the first row and not the highlighted one
- `onHighlight` was told an old row when a text was typed
- `select()` from `onHighlight` was lost while opening
- the text was 1 point higher from the second opening on
- a second chooser did not get Tab while the first was open
- one bad element of a layer stopped the drawing
- a label with a line break was measured and drawn as several lines
- images of icons were remembered without end

`npm run test:screen`: 30 of 30. The code before these changes fails 5 of the same 30.
The rows are now handed over before the field gets its window. Opening with 30 rows, median of 9: 15.4 ms, before 17.4 ms, one run each. The gain is small. With 5000 rows there is none (73 and 75 ms).
Looked at in the pictures: both looks, light and dark, the tint, the completion, a long text. The typed text is half a point lower than the completion.

## [2026-12-31] finding | The field selects a text because it was empty, not because it was early
Setting the text one tick after opening did not help, and one set 0.9 seconds later was selected too. A selection that covers the whole text stays one when the text is replaced, and an empty text counts. A right arrow posted to Hammerspoon's own process puts the caret at the end; no other app can get it. Without the Accessibility permission the text stays selected.

## [2026-12-31] decision | Which keys of a footer button we take
Keys with ⌘, ⌥ or ⌃, and function keys, run their button while the chooser is open. Others are only drawn, since the search field needs them: Return picks, letters are typed. Keys that somebody else has are named in the console.

## [2026-12-31] done | RichChooser 0.3.0: a logo, and working footer keys
`npm run test:screen`: 33 of 33. Unit tests: 170 of 170. Opening with 30 rows, median of 9: 17.7 ms.

## [2026-12-31] decision | Rows are described in the look
Option B of `devdocs/design-core.md` (owner), rows first. `row` of a look has `behind` and `slots`. The layers `hover`, `selection`, `separators`, `sectionNames`, `icons`, `labels` and `accessories` are now one layer `rows`, and the size `sectionNames` is gone. Nobody used them yet, so there is no old name.

## [2026-12-31] done | RichChooser 0.4.0: rows as data, and the look `spotlight`
`npm run test:screen`: 33 of 33. Unit tests: 177 of 177. The comparison with 0.3.0 is in `devdocs/design-core.md`.
The native field goes to the upper of two points when it does not fit evenly. In `spotlight` the typed text was one point below the completion, and is half a point below it now.

## [2026-12-31] finding | Typing during the screen test makes it fail
One run failed 13 of 36 checks: the text "r ? " of the owner's own typing was in the field. The next run, without typing, passed.

## [2026-12-31] decision | The menu of actions uses the native field and the code of the list
The owner asked for a small menu on ⌘K. While it is open, the native field gets its rows, so the keys and clicks need no code of their own. It is drawn by the layers of the list with a small look of its own, `menu` in a look. Typing closes it. An action closes the chooser before `onAction` is called; a button in the footer does not. No menus in menus and no forms.

## [2026-12-31] done | RichChooser 0.5.0: a menu of actions
Unit tests: 190 of 190. Seven mistakes put in on purpose were each found by a test.
`npm run test:screen`: no undisturbed run yet. Somebody typed during both runs of this code: 36 of 40 and 34 of 40 passed. The checks that failed are different ones, so each of the 40 passed once. All checks of the menu passed in both.

## [2026-12-31] decision | The screen test has parts, and stops at the first failure
It took the owner's keyboard for too long, and what they typed made it fail. Now only the parts that a change touches are run. 0.5.0 gets no further full run: each check passed in at least one of the two runs.

## [2026-12-31] done | RichChooser 0.6.0: the colour of the shadow and the width of the border
`colors.shadow` and `borderWidth` in a look. The owner wants the orange of CommandLayer, whose border is `#FF9500` at 1.5 points. The built-in looks are as before. Unit tests: 191 of 191. Not seen on screen yet: `npm run test:screen -- settings`.

## [2026-12-31] decision | What is a setting and what stays fixed
A value is a setting when two good looks want it different, or when people disagree on how it behaves or what it is called. Fixed are the small spacings, how pale a disabled row is, how far the page keys move, and all that is technical. A layer can still draw anything.

## [2026-12-31] done | RichChooser 0.7.0: nine more settings
Asked by the owner. In a look: `top`, `shadowDrop`, `fieldRadius`, `keycap.radius`, `textDesign`, and a list of colours as a gradient. Options: `actionsButton`, `wrap`, `stayOpenWhenEmpty`, `scrollSpeed`. All defaults are as before, but the shadow falls 9 points and not 8.67. 8000 random panels are otherwise the same as in 0.6.0. Unit tests: 202 of 202. Not run on screen yet: `npm run test:screen -- settings`.
With `stayOpenWhenEmpty` the native field gets one row that cannot be picked, so Return needs no hotkey. `wrap` needs hotkeys, since the native field reports nothing at the ends.

## [2026-12-31] finding | Gradients go from left to right only
`hs.canvas` spreads a linear gradient over the diagonal of the shape. From top to bottom, a wide row would show only its middle, nearly one colour. The search field cannot have another font: `hs.chooser` only takes a size.

## [2026-12-31] finding | A hotkey on a bare arrow key is never called
`wrap` did nothing on screen: `hs.hotkey.bind` takes `up` but never calls it, as with the page keys. The stand-in accepted it, so the unit test passed. The stand-in is corrected, the test failed, and `hs.eventtap.bindHotkey` is used now.
On screen this is not confirmed yet: the run after the fix ended without a result while another session worked in the same app.

## [2026-12-31] decision | The looks have neutral names (0.8.0)
Asked by the owner: no names of other products. `raycast` is `standard`, `vscode` is `compact`, `spotlight` is `large`. Older entries here use the old names. The aim is that a person can rebuild a look they know, not that we ship a copy.

## [2026-12-31] finding | The old names of the looks were published
RichChooser 0.5.1 is in main and on GitHub with the looks `raycast`, `vscode` and `spotlight`. The neutral names of 0.8.0 are only on this branch. Somebody who uses an old name gets an error that lists the new ones.
