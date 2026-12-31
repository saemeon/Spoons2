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

## [2026-12-31] done | RichChooser 0.2.0, not yet tried in the app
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

The rows are now handed over before the field gets its window, which should make opening faster; this is not measured.
The screen test ran once, before these changes: 21 passed, 1 failed (the caret behind a given text). It has more checks now, which have not run.

## [2026-12-31] decision | KeyPanel is a Spoon of its own
The owner chose it over extending RichChooser and over a shared core now (`keypanel-scope.md`). In RichChooser the native field holds the keyboard, and a letter types; here hotkeys do, and a letter picks. A core is taken out when the same fix was needed in both Spoons, or when a third Spoon draws panels.

## [2026-12-31] done | KeyPanel 0.1.0, not yet tried in the app
Behaviour and sizes follow CommandLayer's `host/keypanel.js` at 32803df. New: looks as data, a tile's parts by their distance to its edges, `leads`, `onBack`, a shadow, its own escape key, and a pick only when the mouse is pressed and let go on the same tile.
Tested against a fake `hs`; of 33 deliberate mistakes in the code, the tests caught 32, and the last one changed nothing that can be noticed. Both looks were drawn from their elements outside Hammerspoon, with blocks for the icons.

## [2026-12-31] finding | KeyPanel is twice as long as estimated
1,140 lines with comments, not about 500. 102 of them are the two copied files. Of the other 430 lines of code in `lib/`, 124 also stand in RichChooser, mostly in `panel.js`, `looks.js`, `report.js`, `rows.js` and `options.js`. So a core would save more than the scope page says.

## [2026-12-31] finding | hs_menu-gt beside KeyPanel
Read at dmgerman/hammer2spoons f7b08fe (readme, on-screen presenter, notes on dependencies), not run. It draws a menu as square tiles with a letter below each, on the screen or a Stream Deck. It takes keys only: a click goes to the window behind it, and it has no highlight, no arrow keys, no lines above the tiles and one arrangement of a tile. It has what KeyPanel leaves out: levels, commands, pictures that change.
- It makes a symbol larger before tinting it, because a canvas draws an image at the resolution it has. `host/tint.js` does not, so our symbols may be blurred; to be seen on screen.
- A hotkey gets a key before a chooser does. So it gives its keys back while a chooser of its author's other Spoon is open. KeyPanel does not: a row with `stay` that opens a chooser would leave the letters with the panel.
- An action runs when the key comes up. KeyPanel picks when it goes down, so a key held after the panel has closed may type into the app in front (not tried).
- Its Spoons need each other and throw in `start()` when one is missing; only their test files are copied, with a script that checks the copies. For us that does not fit, since CommandLayer ships its Spoons inside itself.

## [2026-12-31] done | KeyPanel 0.2.0, not yet tried in the app
The three weak spots from the comparison with hs_menu-gt; the owner asked for the fixes. Whether the first and the last really showed was not seen on screen.
- A symbol is made larger before it is tinted. The app draws the symbol again at the new size (`HSImage.swift`, `resizeImage`), so it should be sharp.
- `pause()` gives the keys and clicks back while the panel stays on the screen, and `resume()` takes them again. The panel cannot know by itself that a chooser opens, so whoever opens it has to call them.
- What closes the panel (a row without `stay` or `leads`, escape, backspace) happens when the key is let go. Its row is highlighted while the key is down. A row that stays is still picked at once.

## [2026-12-31] done | The owner tried the demo of KeyPanel 0.2.0 in the app
Their verdict: it looks right. They did not say which look they tried, nor anything on a held key; `pause()` with a chooser is not part of the demo.

## [2026-12-31] done | KeyPanel 0.3.0 can leave escape alone
The Command Layer session asked for it, with the owner's yes. CommandLayer has escape as a hotkey while it is open, so Hammerspoon logged an error each time a panel tried to take it. With `escape: false` the panel does not try; the default stays. That CommandLayer draws with KeyPanel since its 0.109.0 is that session's report, not checked here.
