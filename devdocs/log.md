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

## [2026-12-31] done | Ready to be published
RichChooser 0.5.0 and KeyPanel 0.3.0 are merged into main; 0.5.1 and 0.3.1 only add documentation: every size, colour, part and layer of a look. The repository on GitHub is public, with Pages and the topic `hammerspoon2-spoon`, and empty until the owner pushes.
Checked against the rules of awesome-hs2 (read 2026-12-31): the layout fits. Its nearest neighbours of KeyPanel are `hs_menu-gt` and `GridCraft`; it lists no other building block for a chooser.

## [2026-12-31] decision | VoiceInput is a Spoon of its own, taken out of CommandLayer
The owner asked for it. It gives a text and its other readings; what they mean stays with whoever uses it. The end after a pause and the longest time are in the Spoon, since a config without a held key needs them; the matching is not. No entry of awesome-hs2 has the name or listens to speech (read 2026-12-31). `hs.speech` speaks, so the name says input.

## [2026-12-31] decision | The program is named after its sources
CommandLayer compares dates to see whether the listener is old. An installed update can have files older than the last build, and then the old program would run on. So the name has a hash of the sources. Old programs stay in `~/Library/Caches/VoiceInput`, about 0.2 MB each: a copy of the Spoon in another version may still use them.

## [2026-12-31] finding | Hammerspoon drops output that is cut in the middle of a character
`HSTask.swift` (2.0.1) reads what is there and leaves out a piece that is not whole UTF-8. A long result with umlauts could be lost so. The program prints ASCII only, with `\u00fc` for ü. Read in the source, not seen to happen.

## [2026-12-31] finding | No sound leaves the Mac, by Apple's word and our code
Our Swift code writes no file and opens no connection. Apple's page "Asking permission to use speech recognition" says that the transcriber modules of `SpeechAnalyzer` send no voice to its servers, and that the permission for speech recognition is only for `SFSpeechRecognizer`, which we do not use. For `DictationTranscriber` alone Apple says only that it uses the models that work on the device. The traffic of macOS was not measured.

## [2026-12-31] done | VoiceInput 0.1.0, not yet tried in the app
The Swift part is CommandLayer's, split into five files. Old and new gave the same last line in five runs on three sound files made with `say` (English, Swiss German, both at once), and the same error for a missing language. A build took 3 and 6 seconds.
Unit tests: 275 of 275, 42 of them new. Of 45 deliberate mistakes in the code, the tests caught all, two of them only after the tests were made stricter. The microphone, the display on the screen and the keys in the app are not tried.
