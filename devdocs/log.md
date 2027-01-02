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

## [2026-12-31] done | Effects 0.1.0
All six effects of CommandLayer (`host/services/effects.js` at 8db1ff6) are generic, so all moved into `Effects.spoon2`. Its commands, their titles and the question for the emoji stay there. One script compared elements and changes with the original: the same for confetti, thunder and fireworks with three seeds each, and for snow, rain and emoji with four constant numbers (they draw their random numbers in another order now).
New: the timers are stopped with the canvas, `stop()`, a screen of choice, a setting for the emoji and hotkey actions. At this point only tested against a fake `hs`.

## [2026-12-31] decision | Thunder does not overlap with itself
Its strikes are more than a second apart, as fast flashing can harm. Two storms at once would flash faster, so a second `play("thunder")` is ignored while one plays. The other effects can overlap.

## [2026-12-31] finding | Effects on the MacBook's screen: emoji stalls
Hammerspoon 2.0.1, each effect played through `play(name, { screen })` while the keyboard was on the other screen. A timer of 20 ms showed how long Hammerspoon was held up; that is not the frame rate. Longest delay, and delays over 50 ms: confetti 37 ms, 0; snow 37 ms, 0; rain 39 ms, 0; fireworks 70 ms, 1; thunder 51 ms, 1; emoji 120 and 132 ms, 44 and 43 in two runs of 4.7 s. The elements and changes are the same as in CommandLayer, so it should stall there too (not measured). That the moving texts are the cause is a guess.
macOS's list of windows had none of Hammerspoon's left after each effect, nor after `stop()` with four playing (longest delay then 204 ms).

## [2026-12-31] finding | A trial of moving creatures, and timers that hold Hammerspoon up
`trials/actors/`: birds and a horse as limbs whose outlines are blended by `hs.canvas.animate`, moved by a transformation of their own. Both fit one format. On the MacBook's screen: 20 birds 157 ms longest delay, three horses 31 ms, 40 birds 529 and 639 ms, each time one delay at the start.
The cause is one `hs.timer.doAfter` for each change, not the drawing: 1,250 and 2,500 empty timers alone gave 418 and 1,784 ms. 40 birds with a single timer that always waits for the next change: 75 ms. The player of Effects still makes one timer for each change.

## [2026-12-31] done | Effects 0.2.0: birds, horses, a beaver
The trial became the core (`trials/actors/` is gone, its last state is in c2cb4c2). The player asks an act what changes now and when to ask again, so there is one timer for each effect. An act is a timeline that is known from the start (confetti, thunder) or a world of animals that goes on 15 times a second.
Longest delay on the MacBook's screen: birds (25 to 40) 32 ms, horses 30 ms, beaver 27 ms, fireworks 29 ms (70 before). None over 50 ms, no window left.
Hammerspoon keeps loaded files by their path: to try a change, load a copy from a new folder.

## [2026-12-31] decision | Animals decide at each tick, nothing is worked out before
Birds that react to each other need the state of the others, and the mouse can come in the same way later. The owner's wishes: views as a function or a list of drawings, a flock with some intelligence, behaviours that change. The flock is Reynolds' boids: distance, direction, company, and a place to go.

## [2026-12-31] decision | Effects is called ScreenEffects
Owner's choice: "Effects" could also mean sounds or windows. Entries above use the old name.

## [2026-12-31] finding | How NPC engines are built, and whether one can be used
Owner: do not reinvent the wheel; take over names and structure. Read through a reading agent, so not checked word by word.
- Yuka (https://github.com/Mugen87/yuka, 0.7.8, MIT, no dependencies) is a JavaScript library for game AI without drawing: `EntityManager`, `Vehicle` with a `SteeringManager`, `StateMachine` with `State` (`enter`, `execute`, `exit`), messages between entities. Last commit January 2023, not archived. Its `Time` works without a browser; the built file was not tried in Hammerspoon.
- Against us: it calculates in three dimensions, and it moves one entity after the other, so a bird sees some neighbours before and some after their move. Ours lets all decide first.
- Reynolds (https://www.red3d.com/cwr/steer/gdc99/) splits a character into action selection, steering and locomotion: our behaviours, the forces of the flock, and views with movement. The rules of a flock are separation, alignment and cohesion.
- Phaser (https://phaser.io/oss/docs/phaser/concepts/scenes): `Scene`, `Sprite`, animations with `key`, `frames`, `duration`, `repeat`, and a `Timeline` whose entries have `at` and `run`. A `Group` there is only a list. The whole engine draws in a browser, so it cannot be used here.
- Nystrom (https://gameprogrammingpatterns.com): a fixed time step with a limit for catching up; what a kind shares is kept apart from the single one (Type Object); a finite state machine is enough until behaviour gets complex. We use a variable step now.

## [2026-12-31] finding | Yuka runs in Hammerspoon, and gives us little that we lack
Yuka 0.7.8 (`build/yuka.min.js`, 123 KB, 33 KB compressed) loads in Hammerspoon 2.0.1 in 8 ms (`build` file as it is). The same kind of flock with 35 birds on the MacBook's screen: 0.29 ms for a tick with Yuka, 0.27 ms with ours, longest delay 34 and 38 ms, none over 50 ms. Outside Hammerspoon, with 150 birds: 0.29 and 0.47 ms. The weights were set by eye once, so the looks do not compare.
Our whole `lib/world/` has 376 lines (15 KB). The trial with Yuka needed 64 lines that connect it, most of them for its third dimension and its own list of entities. What it has and we do not: more steering behaviours (seek, flee, arrive, offset pursuit, wander, follow a path) and messages between entities.
Owner: 1 MB (the whole package) would be too much, and no third dimension is needed, but we can learn from it.

## [2026-12-31] decision | Our own engine in two dimensions, after Yuka's model; we may switch later
Owner: rebuild the core in 2D, and structure it so that a switch to Yuka is almost a drop-in replacement. `lib/engine/` has Yuka's names, methods and formulas, and the rest of the Spoon uses only its `index.js`; a test checks that. `lib/engine/README.md` has the code for the switch.
Tried in a copy with the real Yuka 0.7.8 in its place: all 108 tests of ScreenEffects that apply passed, and the flock was as tight (mean distance to the nearest bird 44, ours 45).
A reason to switch would be a need for path finding, perception or goals. A new steering behaviour alone is about 20 lines. In Yuka's `dispatchDelayedMessages`, a due message can take another one out of the list in its place (read in the code); ours does not have that.

## [2026-12-31] done | ScreenEffects 0.3.0: the banner and scenes
`play("banner", { text, type })` with `signs`, `cloth` and `plane`, and `play([{ name, at }, …])` for several effects on one canvas. All actors of a scene are in one world. 48 faults put into the code on purpose were all found by the tests.
Longest delay on the MacBook's screen: birds 55 ms (2 over 50 ms), 13 people with signs 52 ms (4 over 50 ms), plane, cloth and confetti in one scene 32 ms (none). One run each.

## [2026-12-31] finding | Free sets of animated actors
Found by a reading agent. Pages of OpenGameArt and Kenney refused it, so what is said about them comes from search results. No file was opened.
- No JavaScript library was found that brings many actors with a clear licence.
- The LPC family is the only one with people, horses, birds, cats and dogs in one style: pixel art, people of 64 × 64 with 8 frames for a walk (https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator). The licence differs by file, and most need credits.
- GameArt2D (https://www.gameart2d.com/freebies.html): 14 free packs, CC0, smooth pictures; game characters, no horse and no bird.
- Quaternius (https://quaternius.com): 12 animals and 52 people, CC0, but in 3D, so they would have to be rendered from the side first.
- vscode-pets: the MIT licence does not cover its pictures; the dogs are CC BY-ND.

## [2026-12-31] done | ScreenEffects 0.4.0: humans, and things that they use
Owner: women and children too, musicians in front of the banner, and general humans for whom carrying something is only one thing they do; instruments and signs are things that a human uses. So `kinds/human/` has bodies and gestures, and `kinds/things.js` has the things: each knows how it looks and how it is held. New: the effect `people`, and `band` for the banner (on, unless it is `false`).
Longest delay on the MacBook's screen, one run each: birds 36 ms, 16 people with signs and band 50 ms, people 38 ms, none over 50 ms. The engine tests and all others of ScreenEffects also pass with Yuka in place of our engine.

## [2026-12-31] finding | Pictures move without stalls, texts do not
70 emoji on the MacBook's screen, one run each of 4.8 s: as texts 149 ms longest delay and 56 over 50 ms, moved by a matrix in place of a frame 157 ms and 51, as pictures 25 ms and none. So the guess of the log's first entry on this was right, and the player now draws each emoji once and moves its picture.
Pictures from files that change their frame ten times in 0.8 s: 27 ms, none over 50 ms.

## [2026-12-31] done | ScreenEffects 0.5.0: messages, meetings, a protest, a chase
- Actors `tell` others something and say what they do `on` a message, as data. The beaver startles the birds, and the first of the protesters makes all march on.
- A `Meeting` is a rule: when one thing comes within a distance of another, both get a message (owner's idea; Yuka calls it a trigger). It makes tomatoes burst and stones bounce, and the cat run faster.
- `when: "middle"` or `"end"` lets an effect wait for the one before. Birds avoid the mouse.
- Cat & Dog by pzUH was downloaded from OpenGameArt (`CatnDog.zip`, 9.7 MB, CC0, sha256 e60f863e…). The Spoon has 16 of its pictures, made smaller: 180 KB.
Checked in Hammerspoon 2.0.1: a click on a canvas under two effects arrives there; a reload of the config in the middle of a protest leaves no window; the canvas has exactly the frame of the screen it was given. 100 faults put in on purpose were all found by the tests. Longest delays, one run each: emoji 26 ms, chase 29 ms, birds with the beaver 34 ms, none over 50 ms; the protest with its bursts 51 ms, one over 50 ms (144 ms and 15 while the test suite ran beside it).
The owner saw the burst of a tomato come in from the top left: it had waited there, hidden, and was blended to the hit. What is hidden now waits where it will be shown; a test checks that for the whole protest.

## [2026-12-31] finding | Delayed messages of Yuka 0.7.8 get lost
Two messages with 0.1 and 1 second: "soon" came twice and "late" never. `dispatchDelayedMessages` takes the last one off its list, whichever is due. The protest needs such messages, so the switch in `lib/engine/README.md` now has an `EntityManager` that repairs it. With it, all 266 tests of ScreenEffects that apply pass with Yuka.
What our own use has shown of our engine: a delayed message can come when things have changed (a tomato was thrown at police who had just left), so the one who gets it has to check. And a state that lasts must say what a second message of the same kind does (the shields came down too early).

## [2026-12-31] decision | The engine stays as it is; new things are data on top of it
Owner: only what stays inside the scope of the engine, more data and not more logic. A new actor, thing, missile, slogan or meeting is an entry in `lib/kinds/` or an effect. What needs new logic is an idea in ROADMAP.md first.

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

## [2026-12-31] done | ScreenEffects 0.6.0: a present that changes hands, and people of paper
- `Prop` is a thing of its own with a holder. It hears "take" and "drop"; who gives, gets or finds is data in `gift`. The engine did not change. What a sprite calls `hand` is where the thing is.
- `lib/kinds/props.js` lists things that are larger or held elsewhere than in their middle. Any other emoji works as well.
- `style: "paper"` is a second set of bodies with their own outlines. The figures are our own: those of South Park are protected.
Checked: 365 tests of ScreenEffects pass with Yuka in place of our engine too, and the tests find 122 faults put in on purpose. Longest delays on the MacBook's screen, one run each: gift 26 ms, gift found by people of paper 27 ms, protest of people of paper 39 ms, none over 50 ms.

## [2026-12-31] finding | Two ways to hold something, and what one way would take
Owner: a person holds an object, uses it, and can pass it on, so a sign should be the same as a present. Read in the code, not tried: `Prop` is of its own, while the things in `lib/kinds/things.js` are limbs of the one who uses them. Three reasons for that:
- they lie between the body and the near arm, and the order of the elements on a canvas is fixed;
- the arms move with them, such as with the drum, the trombone and the trumpet at the mouth;
- a sign is at the same height and as large whoever holds it, so its points depend on the size of the holder.
One way for all would add logic for each of these. Signs, flags and the megaphone, which lie still in the hand, would be the smaller step.

## [2026-12-31] done | ScreenEffects 0.6.1: titles of the actions
CommandLayer lists the actions of a Spoon and dropped its own effects for ours (owner's decision, as the session of CommandLayer reported it). It shows `message`, and also reads `icon` and `keywords` of a binding. Hammerspoon 2.0.1 ignores those two (`hs.spoons.js`), but our rule `spoon/valid-hotkeys` refused them. The names of the 14 actions and `play(name, { text })` stay stable, as settings there use them.

## [2026-12-31] decision | An action may have an icon and keywords
Owner: the rule `spoon/valid-hotkeys` allows `icon` and `keywords` for each Spoon here, beside what Hammerspoon knows. Any other field is still an error. `Spoons2Template` does not have this, so an update of the tools from there must keep it (`BINDING_EXTRAS` in `tools/lib/extract.js`). ScreenEffects 0.6.2 has both for its 14 actions.

## [2026-12-31] decision | WiiM is a client with speakers, not a Spoon with one state
`create(options)` gives each caller a client of its own, with its own speakers and callbacks, since two callers can run in one Hammerspoon. A speaker is an object that keeps its state. Values are words (`"all"`, `"lineOut"`), since the speaker has other numbers for reading than for setting.
Where the two callers differ: the launcher wants every value and shows it in rows; the volume keys want one number at once. So `onState` says what a command just set, and nothing is read by itself.

## [2026-12-31] done | WiiM 0.1.0
Taken from CommandLayer's plugin `wiim`. Changed on the way:
- One limit for all questions of a read, 5 seconds. curl's `--max-time` starts anew with each question, so a speaker that was off took up to 15 seconds.
- A command that was not answered makes the state null. The plugin went on showing the new value until the next read.
- Steps of the volume are added up in the Spoon, without a read between them.
- An address is not asked for again while it is being asked for, and a search that failed starts again with `refresh()`.
Tested against a stand-in for Hammerspoon, and the requests with the real curl against a local server that signs its own certificate. Not tried in Hammerspoon or on a speaker.

## [2026-12-31] finding | WiiM on a real speaker
Tried on one speaker on its optical input, with the owner's yes. The Spoon ran over Node with the real curl, not in Hammerspoon, and the address was given.
- State, inputs, presets (none stored) and equalisers were read. One read of the state takes about 170 ms, `getPlayerStatus` alone about 80 ms.
- One step down and up, mute and unmute arrived, each confirmed by a separate read.
- A command it does not know is answered with `unknown command`. See WiiM 0.1.1.

## [2026-12-31] done | RichChooser 0.9.0: objects, as a trial of a shared core
Asked by the owner: elements with settings, one structure for all Spoons, and ready-made elements in it. On the branch claude/richchooser-0e8faa only. Key caps and badges are objects; a sign of ScreenEffects is drawn from the same format in `tests/trial/`. 8000 random panels are drawn as by 0.8.0. The format, the numbers and the elements that the Spoons have in common are in `design-core.md`.

## [2026-12-31] finding | The full screen test of RichChooser, stopped at step 91 of 116
39 checks passed: typing, list, buttons, menu, opening, speed. Then another app came to the front, which closes the chooser. Not reached: some pictures of the looks, `settings` (with `wrap`) and `objects`.
Opening took 28.6 ms (median of 9) against 18 ms before, while the computer was busy (load 13). Putting the elements together takes 0.03 ms longer than in 0.8.0, so the objects do not explain it. To be measured again.

## [2026-12-31] decision | A shared core for the Spoons that draw
The owner said "Build the core". This replaces "KeyPanel is a Spoon of its own" where that says no core now; KeyPanel stays a Spoon of its own. Why now: the border width was needed in both Spoons, the trial showed that one format suits a key cap and a sign that moves, and the owner wants one structure for all Spoons, which improves when one of them meets something it cannot describe.
Rules agreed on: the core says what an object is, never where it goes or when it moves; something enters when a second Spoon needs it, or when a Spoon cannot be built cleanly without it.
Shared by copies that a script makes. A Spoon that the others need was turned down: Spoons have no dependencies, and each is installed alone.

## [2026-12-31] done | drawing/, RichChooser 0.10.0 and KeyPanel 0.4.0
- In it: the format, `framed` (panel box and framed box are the same thing, with and without a shadow), `line`, `icon`, `keycap`, the merging of looks, reports, icons. Not in it: `tint` (only KeyPanel has it), `compose` (the lists and buttons of RichChooser would bend it), badge and button (only RichChooser).
- Both draw as before: 8000 random panels each, 338,811 and 447,080 elements, none differs, and the order is the same. An image that names its defaults counts as equal to one that does not. RichChooser's footer draws its buttons with `button` now.
- New: `borderWidth` in a look of KeyPanel.
- `drawing/index.js` is the one entry with what others may use.
- Lines of code without comments in `lib/`: 2,197 before; 2,101 now, 162 of them in the core. A copy of the core is in each Spoon on top of that.
- Not seen on the screen since the change.

## [2026-12-31] decision | The shared core is offered as a Spoon
Owner: "Yes. I think I want a spoon. It's just, I mean, it doesn't cost anything, and other people could use it if they wanted to." It is for other people: RichChooser and KeyPanel keep their own copies, so that each is still installed alone. The name `CanvasElements` is a proposal; the owner has the last word.

## [2026-12-31] done | CanvasElements 0.1.0, not yet seen in the app
- It passes on what `drawing/index.js` has for drawing and adds `show`, `textWidth` and `demo`. No new elements.
- A canvas cuts off what goes over its edge, so `show` leaves room for edges and shadows. A blur of 10 reaches about 15 points: the app draws it with a standard deviation of half the number (`CanvasElementDrawing.swift`).
- The examples in its documentation are run by the tests, against a stand-in for Hammerspoon.

## [2026-12-31] done | ScreenEffects 0.7.0: nicer banners
- Cloth: a border and a fringe, and two tails behind a plane. Signs: round corners, a rim, turned up to 5 degrees each its own way. New type `bunting`: a string of flags with a letter on each.
- `colors`: `party`, `pastel`, `gold` or `forest`, from `lib/kinds/palettes.js`. A test asks for a contrast of 3 between a text and what it stands on.
- The engine did not change. The sprite can now turn a text: its point may have a third number, the degrees.
Checked: 380 tests of ScreenEffects pass with Yuka in place of our engine too, and the tests find 137 faults put in on purpose. Longest delays on the MacBook's screen, one run each: signs 48 ms, cloth 29 ms, bunting 33 ms, bunting with 58 letters 31 ms, none over 50 ms.

## [2026-12-31] done | WiiM 0.1.1: a refused command resolves with false
`restart()` on a WiiM Pro Plus (firmware 4.8) is answered with `unknown command`, and the speaker does not restart: it answered for 150 seconds without a gap. WiiM's document names `reboot` (2.5.1) with the answer `{"status":"OK"}`, so the command is kept.
0.1.0 resolved with true, since the speaker answered. Now `unknown command` and `{"status":"Failed"}` resolve with false, and the state is read again. Seen on the speaker too: `restart()` gives false, a mute command true.

## [2026-12-31] decision | CanvasElements leaves out `chain`, `merge` and `createGuard`
They help our own Spoons with looks and mistakes and do not draw. A name that others use is hard to take away, so they went before the first push. They stay in `drawing/index.js` for the Spoons here.

## [2026-12-31] done | RichChooser 0.10.1: function keys run their button
The screen test found it: F6 of a footer button did nothing. `hs.hotkey` took the key but did not get the posted one, as with the arrow and page keys. Function keys go through `hs.eventtap.bindHotkey` now, and through `hs.hotkey` only without the Accessibility permission. A held key runs its button once.
Only posted keys were tried, not F6 on the keyboard. The event tap does not say when somebody else has the key, so for function keys the console no longer names that.

## [2026-12-31] done | RichChooser on the screen since it draws through the shared core
`npm run test:screen -- objects speed looks settings`: 8 of 8, to the end, with 0.10.1. The run before it stopped at F6. The parts `typing`, `list`, `buttons`, `menu` and `opening` were last run with 0.9.0.
- Wrapping with the arrow keys, `stayOpenWhenEmpty`, F6, an edge, a gradient, badges and outlined key caps work.
- Opening with 30 rows, median of 9: 18 ms, at a load of 7 to 8, against 28.6 ms at a load of 13. So the shared core did not make it slower. With 5000 rows: 76.5 ms.
- All 16 pictures were looked at. 15 are right, among them `compact` in dark, `standard` in light and the menus of the three looks. The menu of a short panel was not seen: its picture was taken when the next part had begun. The test waits there now, but was not run again.
- The pictures in the README look the same as the looks now.
- Known and still so: symbols are white on a light panel while macOS is dark, and the typed text has a dark rim in light mode.

## [2026-12-31] decision | Return without rows leaves the chooser open
The owner agreed to the proposal in the roadmap, and to work on all open points of RichChooser. `stayOpenWhenEmpty: false` closes it as before. Version 0.11.0.

## [2026-12-31] done | RichChooser 0.12.0: the footer and the line of the search field are slots
Step 2 of `design-core.md`. Rows, footer and field share `layers/slots.js`. New in a look: `footer`, `field` and `button`; new option: `fieldButtons`; a button can have an icon.
- Buttons can only be at the right of the text: the native field begins about 45 points before its text and would lie over them. At the right it ends where the first button begins. Its place is worked out once, at opening, so these buttons do not change with the row.
- 8000 random panels in the three looks are drawn as by 0.10.1, but for one thing: a footer text that is too long and has no buttons beside it is cut 6 points earlier. The frame around the footer's text is as wide as the text now.
- Unit tests: 158 of RichChooser, 7 of them new. Six mistakes put in on purpose were each found by a test or by the comparison, two of them only after those were made stricter.

## [2026-12-31] decision | Typing while the menu is open stays as it is
It closes the menu and goes on in the search field. Proposed in the roadmap; the owner told us to do all open points. Filtering the actions would need the native field for a second text.

## [2026-12-31] finding | Review of the core
It works; five smells in our code, none of them a bug, and seven hacks that `hs.chooser` needs. The list and the proposed steps are in `design-core.md`, "Review". Nothing of it is built.

## [2026-12-31] decision | `scrollSpeed` stays 10
The owner scrolled a list on the trackpad at 10, 20 and 30 points a line and found 10 right. Of 1944 events, 1134 (58 %) had no line at all, so slow scrolling is jerky at any speed. The exact distance has to come from Hammerspoon; the request is drafted in `hammerspoon-requests.md`.

## [2026-12-31] done | RichChooser 0.12.2, seen on the screen
- `npm run test:screen` with 0.12.0: 45 checks passed, among them all of `typing`, `list`, `buttons`, `menu`, `opening`, `looks`, `settings` and `objects`. It stopped in `slots`, whose click was meant for a narrower button. Opening, median of 9: 19.6 ms at a load of about 8; 5000 rows: 79.4 ms.
- Its picture showed two gaps between the icon and the keys of a button without a label. Fixed in 0.12.1, and `slots` passed then, 6 of 6.
- The last picture showed the scroll bar beside a floating footer, over the round corner of the panel. It ends above the footer in 0.12.2. This is proven by a test, not seen on the screen again.
- The menu of a short panel (picture 18) is right: it goes over the end of the panel and is not cut off.

## [2026-12-31] done | RichChooser 0.13.0: a mark is made once, and the header is slots
Steps 1 and 2 of the review of the core, asked for by the owner.
- 23 key caps and 2 buttons are made for each draw of the standard look, before 46 and 4. That was not about speed: 0.11 to 0.13 ms in Node, before 0.14 ms.
- New in a look: `header` with `slots`, `titleSize`, and `align: "center"` for the lines of a slot. A long title is cut before it reaches the logo.
- Changed for looks of one's own: the layers `title` and `logo` are one layer now, `header`. `titleSize` sets the title, not `labelSize` less 1. A look with the logo elsewhere has to leave it out of `header`; `hasLogo` guessed that before.
- Found on the way and fixed: a text in a slot at the left of the label was not drawn when it was narrower than two letters. No built-in look has one.
Checked: 8000 random panels, in the three looks and in one with slots everywhere, are drawn as by 0.12.2, and as many with wide letters that are often cut. Four faults put in on purpose were found, one of them only with the wide letters. 797 tests pass. Not seen on the screen.

## [2026-12-31] done | RichChooser 0.13.1: seen on the screen, and a sharp title
- `npm run test:screen` with 0.13.0 stopped at "return reports the modifiers"; `typing` and `list` had passed. Run again with the other parts, `buttons` last: 38 of 38, to the end. The cause of the stop is most likely the test's timing, see `memory.md`. Opening, median of 9: 21 ms, before 19.6 ms; 5000 rows: 77.8 ms.
- 21 pictures were compared with those of 0.12, pixel by pixel. The title in the header was blurred, since its middle was worked out between two pixels. It begins on a whole point in 0.13.1, up to half a point beside the exact middle.
- The scroll bar ends above the floating footer, as built in 0.12.2. Nothing else differs but the caret, and picture 20, which was taken too late before.
The part `looks` was run again with 0.13.1: the title is as sharp as in 0.12, in light and dark.

## [2026-12-31] done | WiiM 0.2.0: what a speaker cannot do is not sent to it
- `setInput()`, `setEqualiser()` and `playPreset()` look at the speaker's own lists first, `restart()` at its model, and a command that was an `unknown command` is not sent again. `supports(command, value)` tells the caller. A speaker that does not tell gets the command. This costs one more question for these four commands (the model is asked for once), none for the volume.
- Fixed: `setRepeat("off")` set Repeat All. WiiM's document sets with 0 (off) and -1 (all), but the speaker answers with the number it was given, and reads 0 as "all" and 4 as "off". The number that is read now also sets.
- Tried on a WiiM Pro Plus: 19 commands, each with its answer, the state after it and what was sent. Not tried: play, next, previous, another input or output, and how the repeat plays, since nothing was playing from the network.

## [2026-12-31] done | WiiM 0.2.1: a change of the input
Tried on a WiiM Pro Plus with Wi-Fi, Bluetooth, Line In and optical. Each change was made and read right.
- From Bluetooth to Wi-Fi the speaker says nothing for 3 to 5 seconds, drops the first question of a read and answers the others. The state was null then, as for a speaker that is off. Such a read is now asked again, once.
- Each input has a volume of its own. A step of the volume right after a change counted from the old one. A command whose outcome is not known now makes the state old.
- Play, next and previous are answered with `OK` also when there is nothing to play. The state then stays as it is.

## [2026-12-31] done | WiiM 0.3.0 brings a plugin for Command Layer
Command Layer 0.114.0 loads what a Spoon exports as `commandLayer` (its log, 2026-12-31). So WiiM holds the core, and `lib/commandlayer.js` only shows it. This replaces the plan of a copy in Command Layer. The launcher calls the Spoon; the core does not know it.
The layer came from the session that works on Command Layer. Changed here: a refused command says "cannot do that", the row for a restart is hidden for a model that cannot, and `shuffleOnce` is offered.
Its 11 tests with the launcher's code pass (one number for the repeat and an answer to `getStatusEx` changed in them). Not tried in Hammerspoon.

## [2026-12-31] done | CanvasElements 0.1.0 seen in the app
`demo()` ran for 15 seconds on the MacBook's built-in screen, with the owner's yes. All elements are drawn as intended in light and dark, and no shadow is cut off. Putting both halves up took 13 ms, one run. It draws through `show` and `whole`, so the way of drawing an object as a whole with one shadow works outside the trial too.

## [2026-12-31] done | The documentation of CanvasElements, read as a newcomer
Added: what `spoon` is in the examples, where places count from, which colours work, that a shown object does not change, and a complete example that moves an object. The tests run that one too, against a stand-in; it was not seen in the app.
Corrected: `whole` fades an object as one only when it has a shadow. Without one, each layer fades by itself (`drawNestedCanvas` in `CanvasElementDrawing.swift`, and seen in the picture of the trial).

## [2026-12-31] done | CommandLayer uses VoiceInput and WiiM
It listens through the Spoon VoiceInput and removed its own listener (its commit 0ed3d99), and takes the WiiM plugin that the Spoon brings (739d1ee).

## [2026-12-31] decision | MediaStack: one Spoon for Plex, qBittorrent, Radarr and Sonarr
Owner: "I really think I want 'arr' spoon that holds like plex, qubit, torrent, radar, sonar, etc. Like the whole stack", and to the proposal: "yes. we can still iterate and change". Agreed:
- The name `MediaStack`, since `arr` does not cover Plex and qBittorrent.
- 0.1 reads only, but for pausing and resuming a torrent. What changes something comes next, each with a question first.
- `commandLayer` is a list of four plugins, so that `plex.watch`, `plex.address` and the switch of each service stay. Command Layer has to accept a list for that.
- Keys are in `hs.keychain`, one for each address, and typed into a macOS dialog that hides them. Turned down: `security` in the terminal, as Command Layer has it. It keeps today's Plex token, but any program of the person can ask `security` for it.

## [2026-12-31] finding | What exists for a media stack
No Spoon covers it; the nearest is TorrentToQbit (manos/Spoons, Hammerspoon 1), which sends torrent files. The Raycast extensions for the four are MIT and were read closely, after the owner's idea to "scan raycast extension and mirror them if designed well". Taken: the views (search with a mark for what is there, queue, coming up, missing, status, what is playing). No code was copied. Done differently:
- Their Sonarr queue asks for no page size, and Sonarr then gives 10. It does not group a season either, which has one entry for each episode.
- They load the whole library to mark what is there; the search gives an `id` above 0 for it.
- `timeleft` is "02:03:04" below a day and "1.02:03:04" above. Radarr's missing films include some that are not out yet (`isAvailable`).
- Left out: deleting a torrent with its files, sort and display options, tags, a second server.

## [2026-12-31] done | MediaStack 0.1.0
Tested against made-up servers, the requests with the real curl against a server on this Mac, and the four plugins in Command Layer's own kernel (its checkout at 49eedf5). Not tried: in Hammerspoon, the dialog for a key, and any real server.
Changed from the plugins: `watch ` shows the typed title in its row (it read `Watch ${title}`), `radarr ` and `sonarr ` show results instead of only opening the search in the browser, and a key is asked for in a dialog instead of the terminal.

## [2026-12-31] decision | The launcher plugins of MediaStack are on at first
Who loads the Spoon wants its plugins, so they no longer switch themselves off. Commands need an address before they show, and nothing is asked of a server without one. `<name>.enabled` still switches one off. Raised by the Command Layer session, decided here; the owner has not been asked.
Tried in a copy of Command Layer 0.117.0 (e1bf5f9) without its own four plugins, through its `withPlugin()`: all four load without a problem, with made-up servers.

## [2026-12-31] done | CanvasElements names mistakes
Owner's yes. A setting that is missing, unknown or of the wrong kind throws an error that names it, also in a layer of a nested object. Before, a text without a size had no place and was simply not drawn. The checks are a table in `CanvasElements.spoon2/lib/check.js`, not in the core: RichChooser and KeyPanel check their looks themselves and draw often.

## [2026-12-31] finding | What an element library needs: arranging, then a bar
Asked by the owner. 13 drawing tools and about 45 Hammerspoon projects were looked at by two agents, and mpltablekit here. No library of elements for `hs.canvas` was found. The tools have rows, columns and padding in common; the projects draw a progress or level bar most of all that we lack. The proposal is in `elements-scope.md`.

## [2026-12-31] decision | CanvasElements gets arranging and a bar, 0.2.0
Owner: "Build both steps." `line` is now `text`, which is as wide as it needs; `row` and `column` make one object of several; `framed` goes around an object with `padding`; `bar` shows a share. `bar` is only in the Spoon, since no Spoon here needs it.
`row` and `column` are in the core although only RichChooser needs them: it has one of its own. It is on a branch of its own, so `line` stays in `drawing/elements.js` until it moves over. KeyPanel uses `text` already (0.4.1).
16,000 random panels of RichChooser and KeyPanel are drawn as before. The new gallery was seen in Hammerspoon with the owner's yes, light and dark; it took 14 ms to show. The recipes were run only against a stand-in.

## [2026-12-31] finding | `line` of CanvasElements was published for some hours
0.1.0 was pushed with `line` (5c01286), before 0.2.0 renamed it to `text`. The rename stays: the documentation says that names may change, and 0.2.0 follows on the same day.

## [2026-12-31] finding | 30 signs do not stall as pictures
ScreenEffects 0.8.0 draws with the shared core. Signs, placards, flags, the text of a cloth and emoji are objects of it (`lib/sprites/things.js`); `player.js` draws each once and moves the picture. A figure whose outline keeps its shape is only moved: 86 outlines at a tick, before 374, for 30 signs of paper people.
On the MacBook's screen, 30 signs, longest delay and delays over 50 ms. Before: 80 ms, 28 (drawn, 8 s) and 94 ms, 108 (paper, 12 s). After: 35 and 32 ms, none (drawn); 37 and 33 ms, none (paper). One more run of the drawn ones, right after Hammerspoon had read its configuration anew, had one delay of 66 ms. The protest of paper people: 31 ms.
An edge of a box lies half under its inside, so the rim of a sign is a box of its own.
Open: the letters are pictures at twice their size, which was not compared on a screen larger than the MacBook's.

## [2026-12-31] done | Richer confetti and fireworks
Owner: "yes weather looks ok. confetti and firework could be a bit more complex". Confetti: paper, dots, triangles, stars and streamers, which sink to and fro and turn over in five swings; 4.25 s, before 2.9 s. The pieces move in six paces, as each time of its own costs a change, and with one pace all are seen from the edge at once. Fireworks: a star, a palm, and a kind whose sparks burst again; rockets lose embers. How the sparks of a kind look is a table (`STYLES`).
On the MacBook's screen, two runs each, longest delay: confetti 29 and 30 ms, fireworks 30 and 33 ms.

## [2026-12-31] done | Fireworks that are not too clean
Owner: "the firework, I think there we need some randomness [...] that the things also be go in curves [...] it looks too perfect or too clean now." Each spark has its own direction, reach, bend and end. The air slows it down, it sinks, and its tail lies on the way it has come. The kinds come in another order each time, and the starts, places and sizes differ more. Heart, star and ring differ little, so that they can still be read (`wild` in `STYLES`).
A canvas blends in straight lines, so a way is cut into up to ten pieces, at the same seconds for all sparks of a burst. With ten points in each tail, two runs on the MacBook's screen had no delay over 50 ms, and seven later ones had 4 to 9 (58 to 71 ms), mostly in the finale. So a short tail has only two or three `bends` now: four runs with 36 to 49 ms and none over 50 ms. That is near the limit.

## [2026-12-31] done | Confetti that falls in one go
Owner: "the confetti falling down look very strange. they somehow jump left-right-left". Each piece made five wide swings, and stood still at the end of each. Now it is thrown, slowed by the air and sinks, as the sparks of the fireworks do (`lib/flight.js`), with a sway of at most 0.9 % of the width. A place every 0.1 seconds, for all pieces at the same time.

## [2026-12-31] done | A zoo, 0.9.0
Elephants that trumpet, a rabbit that hops and sits up, penguins that drop on their belly and slide, and fish that swim through the air. `play("zoo")` brings some of each, `type` many of one. All four are only data in `lib/kinds/`; the actors and the engine are as before. An animation that is shown once, such as to lie down, lasts a little longer than its state, since a state ends at the first tick after its time.
On the MacBook's screen, longest delay: zoo 45 ms, elephants 39 ms, penguins 48 ms, fish 35 ms, confetti 32 and 29 ms.

## [2026-12-31] finding | Effects stutter while something else in Hammerspoon is busy
Some runs had delays of 100 to 500 ms for a few seconds, also at the end of the confetti, when hardly anything is left to draw. Without an effect there was none in 75 seconds. In the one run that was compared with the system's log, they began in the second in which a text field became active in Hammerspoon, as when a launcher opens. The RichChooser session then said that its test on screen had run at the same time as the effects. So that test is the likely cause; the times of the two were not compared. Compare the log (`log show`, process `Hammerspoon 2`) before blaming an effect.

## [2026-12-31] done | A rocket, runners and dancers, 0.10.0
A gesture of a human can now place the legs too, lean, turn around and leave the ground (`lib/kinds/human/moves.js`). A move is written once and works for all bodies, drawn and of paper. The dance is a table of moves in `lib/effects/dancers.js`; all dancers have the same states with the same times, so they stay in step without a message. The rocket is an actor whose states get faster and faster, and its smoke is parts with steps. The engine and the actors are as before.
On the MacBook's screen, longest delay: rocket 27 and 27 ms, runners 34 and 30 ms, dancers 48 ms. Paper dancers in three runs: 72 ms (one over 50), 149 ms (five over 50), 38 ms (none). They redraw 72 outlines at each tick from beginning to end, fewer than paper runners with 108, so the amount of drawing does not explain it. The cause is not known.
Asked whether the zoo should move to the shared drawing core: no. The core draws things that keep their shape, and an animal changes its outline at each tick.

## [2026-12-31] done | MediaStack 0.2.0 adds titles to Radarr and Sonarr
Owner: "start on 0.2, adding titles to Radarr and Sonarr". New: `choices()` and `add(title, options)`, and in the launcher a pick of a new title asks for quality, folder and "search now" in one form. The last answers come first the next time, since the launcher's form cannot preselect.
- Added to the agreed question: which episodes of a series (all, future, first or newest season). Without it "search now" fetches every season.
- "Search now" is off until it was chosen once.
- An added title is monitored. A film counts as available from its release on, not in cinemas. A series has season folders and the type "standard"; anime and daily series are changed in Sonarr.
- Read in the source of both: they fetch the details of a title themselves, so its number, name, quality and folder are enough, and they answer 400 with a list of errors when they turn one down. That its text is in `errorMessage` was not seen in the source; without it the message has the error number only.
- An added title can take long, so it has 30 seconds. After silence the message says to look before adding again.
Tried in a copy of Command Layer 0.119.0, with its form and without. Not tried: Hammerspoon and a real server.

## [2026-12-31] done | Birds with six looks, 0.11.0
Owner: "maybe humans should kind of have a core and then an optic, so their behavior would be shared. maybe also possible for birds". `lib/kinds/bird.js` has how birds fly once, and a table of looks: `drawn` as before, `paper` (folded cranes), `parrot`, `gull`, `swan` and `goose`. A look is data: limbs, colours, size, how fast the wings beat, how many are in a flock, and the points for a lift of the wings. The option is `style`, as for people; an unknown one throws an error.
On the MacBook's screen, one run, longest delay: paper 36 ms, parrots 35 ms, gulls 30 ms, swans 32 ms, geese 29 ms.
Owner: "i would like to also have goose or schwan as flying birds. i.e. as i have as wallpaper". The wallpaper shows three swans, one behind the other. So a look can have a `place` for each bird: they then cross in formation, all at the same speed, in place of the swarm. Swans fly in a line and geese in a V.

## [2026-12-31] done | RichChooser 0.13.2 draws with `text` and `row` of the shared core
`label`, `beside` and our `SPARE` are gone, and `line` has no user left, so it can leave `drawing/elements.js`. The branch of the core (`claude/richchooser-0e8faa`) is merged into this one for that. 8000 random panels are drawn as by 0.13.1.

## [2026-12-31] finding | Texts are what a panel costs
`npm run price` (new; 45 s on the screen, no keyboard) draws a small panel and one thing more at a time, and takes Hammerspoon's processor time. One run of two rounds, on a Mac with a load of 26 to 33, so compare the numbers rather than trust each.
- A rule fits all 23 panels within 3 ms: 6.8 ms, and 0.39 for each text and 0.12 for each other element. Our own JavaScript is 0.2 to 0.5 ms of it, handing over 0.4 to 1.2.
- The reason, read in the source of 2.0.1: `CanvasElementDrawing.drawText` makes a new `NSImage` of each text at every redraw, and each change redraws all elements. Icons cost next to nothing, since we keep their images.
- Three matched letters in each row cost most: 17 ms, five times the texts.
- Opening, median of 9: `hs.chooser` alone 2.2 ms, a small look 14.6, `large` 17.1, `standard` 18.
Processor time on all threads, without the window server. How long the main thread is held up was not measured.

## [2026-12-31] done | RichChooser 0.14.0: the looks `alfred` and `plain`, and prices in the documentation
- `plain` is the least there is; more goes on top of it. `alfred` is from memory of that launcher, not from its files: Alfred is not installed here and a search found no numbers. Nothing in it is code but the choice of a colour for the highlighted row.
- The demo has no logo any more: the stars were made up by us and belong to no look.
- The placeholder begins 2 points later, since the caret stood on its first letter.
- The caret itself is that of macOS: its colour, its height and its blinking come from Hammerspoon's text field and cannot be set.
Not seen on the screen.

## [2026-12-31] done | RichChooser 0.15.0: texts are remembered as pictures, and a typed letter comes before the panel
The owner found typing slow. The search field is Hammerspoon's own, so a visible one would not be faster: it shares its thread with our drawing.
- `lib/host/surface.js` makes each text into a picture once, on a canvas that is never shown, and draws the picture. Only on a screen with two pixels for a point, since `imageFromCanvas` makes such pictures; elsewhere texts stay texts. 500 are kept.
- While a letter is dealt with, the panel is drawn 8 ms later. Rows, highlight and keys are right at once, so Return after a fast letter picks the right row; what comes within the 8 ms takes the place of the waiting panel.
- `npm run price`, ms of processor time per draw, before (load 26 to 33) and now (load 7 to 20): small 11.7 and 2.8, `standard` 28.8 and 4.6, `compact` 44.3 and 4.8, `large` 21.9 and 4.4, three matched letters in each row 29 and 4.0. With all labels new at each draw 12.
- Opening, median of 9: small 14.6 and 5.9, `large` 17.1 and 8.1, `standard` 18 and 10.9; `hs.chooser` itself 2.2 and 1.5. The load differed, so a part of this is the Mac.
- Texts against pictures of the same panel: no pixel differs by more than 30 of 255, and they are sharp on the screen.
Not measured: the time from a key to its letter on the screen.
Screen test: the parts typing, list, buttons, menu, opening, speed and looks passed ("return reports the modifiers" in the second run). The part looks lost the picture of `large` to a chooser that was closed; settings, objects and slots passed in a run of their own (11 of 11).

## [2026-12-31] finding | Two sessions on one screen
A screen run of RichChooser and one of ScreenEffects ran at the same time: a fish is in a picture, and the chooser was closed. Another run got letters that the owner typed elsewhere. `pgrep` before the start does not help against a run that starts later.

## [2026-12-31] done | RichChooser 0.16.0: the completion stands where the text will be, and the menu can be moved
- The owner saw a gap before the completion. The text of the native field began further left than assumed: 1.1 points at size 18, 1.35 at 13, 0.6 at 28. The rule `28 + 0.95 x size` came from pictures at two sizes. The magnifying glass beside the text grows in steps, so `lib/host/field.js` has a list now, read from the same bar built in Swift.
- The completion begins where it is in the whole text, not behind the typed part: two letters can stand closer together.
- `menu.place` is `"corner"` or `"row"`, and `menu.shift` moves the menu from there. All looks have 16 points to the right and down, over the edge of the panel.
Seen on the screen with `npm run test:screen -- completion`, a picture before and after Tab: the letters do not move in `standard`, `compact` and `large`, and by half a point in `alfred`. The menu over the edge looks right in all four, also in a short panel.

## [2026-12-31] done | RichChooser 0.16.1: the placeholder begins where a typed text does
The owner saw the first letter jump when they typed what the placeholder says. The 2 points of 0.14.0 that kept it clear of the caret are gone; the caret touches the first letter instead.

## [2026-12-31] decision | The menu of actions opens beside the row
The owner compared both places in `alfred` and chose the one level with the highlighted row, 16 points over the right edge. It is the default of all looks since 0.17.0; `menu: { place: "corner" }` in a look has the old place.
The pictures of the README were taken again, with `npm run test:screen -- readme`. In the light one the symbols of the menu are white on white, since macOS was dark.

## [2026-12-31] decision | The name CanvasElements stays
Owner: "ok use CanvasElements". It says what is inside, in Hammerspoon's own word. Its weak spot: Hammerspoon calls the raw parts of a canvas elements too. Turned down: `CanvasKit`, the name of Google's drawing library for JavaScript; `CanvasBlocks`, less clear; `Elements`, too general.

## [2026-12-31] done | `line` is out of the core
RichChooser 0.15.0 uses `text` and `row`, so nothing used `line` any more. The versions of the Spoons stay: only an unused function is gone from their copies.

## [2026-12-31] done | A disco on the beat, 0.12.0
Owner: "make the dancers a general class also, so that we also extend dance moves", "sync it to the audio output [...] beats per minute", "a disco ball and disco lights", "maybe also a dj, a crowd, disco stu". The star is our own figure in that spirit, not a copy of the character.
- A dance is a list of moves and a gesture itself (`lib/kinds/human/dance.js`), so anyone can dance. Before, each move was a state, and a state ends up to a tick late: that adds up. Now one state lasts the whole dance.
- `lib/beat.js` has the tempo; `lib/actors/dancer.js` lets someone come, dance and leave, and all begin on the same beat. The dance begins 0.1 seconds early, since a tick is seen later than it is worked out.
- The light never flashes: only colours and places change quickly, not how bright much of the screen is.
- `tap()` takes eight taps, sets `bpm` to a whole number, and starts the disco on the eighth.
On the MacBook's screen, one run, longest delay: disco 29 ms, disco of paper people 41 ms. Not tried: tapping along to music.
Owner, asked how the tempo should be found for now: "ok tab for bpm is nice".

## [2026-12-31] finding | Paper dancers stutter when Hammerspoon does something else
Twelve paper dances on the MacBook's screen, with a 20 ms timer and the system's log. No cause was found in ScreenEffects, and nothing was changed.
- Eight dances with no sign of a text field in the log: no delay over 50 ms, longest 33 to 44 ms. Four dances in which a text field became active in Hammerspoon, as when a launcher opens: 15 delays over 50 ms, longest 255 ms.
- Eight of the 15 fall into the seconds of that activity; five of them within 0.1 s of the field opening. The other seven, all in one dance and 4 to 15 seconds after a field had opened, are not explained.
- The tick is not what is slow: in the delays it took 14 ms at most, as in the good dances, or no tick ran at all. Paper dancers reach 30 to 44 ms without any disturbance (drawn ones under 30, one run), so little is needed to pass 50.
- Control: a plain `hs.chooser` with one row, opened five times with nothing playing and five times in a paper dance. Each opening held Hammerspoon up: 35 to 49 ms alone (mean 40), 42 to 58 ms in the dance (mean 50). Between the openings there was no delay over 30 ms alone, and none over 41 ms in the dance. So opening a text field is a cause of its own, and the dance adds about 10 ms. The longer delays, up to 255 ms, were not reproduced with the plain chooser.
- Not the cause: garbage collection (6 to 9 ms when forced) and the time of the run (delays came from 3 to 22 s). Four `node` processes at 100 % ran in good and bad dances alike.
The three runs of 0.10.0 fit: all six delays over 50 ms of the first two fall within about 0.2 s of a text field opening or being used, and in the third, with none over 50 ms, no field opened.

## [2026-12-31] done | ScreenText 0.1.0
Draws an area with macOS's `screencapture`, reads it with `hs.ocr`, and copies the text or gives it back.
- Hammerspoon has no call for QR codes and barcodes. macOS's Vision does it from `osascript` in a few lines, in about 0.2 seconds for each area.
- In an area a code wins over the text: near a barcode the text had the same number with a wrong letter behind it. The whole screen and files give the text only, since a code somewhere on them would hide all of it.
- A complaint of `screencapture` counts only when there is no picture, and silence without a picture is Escape.
- Not asked by the Spoon: the permission. It names the page in Hammerspoon's settings.
- Found on the way: `hugoh/TextCapture.spoon2` of 2026-12-30 copies the text of an area too. The question is in ROADMAP.md.
Tried with pictures made for it: the codes by the Spoon's own code, the text by the same Vision calls in Swift. Not tried: Hammerspoon and the real screen.

## [2026-12-31] decision | A Spoon of our own for timers
Looked at first; nothing was copied.
- `hs_countdown-gt` for Hammerspoon 2 (dmgerman/hammer2spoons, MIT): one countdown at a time, in whole minutes, without a name, lost at a reload, and it needs two more Spoons. Good: it keeps the end time, and reads a time of day where a time that has passed means tomorrow. Both are here too.
- Cherry and CountDown for Hammerspoon 1 (MIT): one countdown each. Cherry counts seconds down, so sleep makes it late.
- Raycast's Timers (MIT): several with names, a list, the menu bar, "stop the one that ends next". That is the model for the list and for the actions `pause` and `stop`. Left out: stopwatches, presets, a sound that repeats.
- Raycast's Pomodoro: the lengths, and the long break after some rounds. Left out: statistics, pictures, quotes, Do Not Disturb.
- A Pomodoro module in the dotfiles of sugarshin: a break begins by itself and the next work waits. Taken over as an idea.

## [2026-12-31] done | Timers 0.1.0
Timers with names, several at once, Pomodoro rounds, the menu bar, actions for hotkeys, and a plugin for Command Layer with the prefix `timer `. 33 tests with a made-up clock; each failed on at least one of 63 deliberate faults, and each fault made a test fail. The plugin ran in the kernel of Command Layer 0.120.0 against its fake host. Not seen on the screen or heard.

## [2026-12-31] done | KeyboardLock 0.1.0
No Spoon for Hammerspoon 2 did this: awesome-hs2, the topic `hammerspoon2-spoon` and a search of the code found two private modules, both without a timer. Why it always unlocks is in `devdocs/keyboardlock.md`.
- It does not lock while Secure Input is on, and unlocks when it comes on: the keys would go on to the app.
- It unlocks at sleep and when the screen is locked, since nobody sees the message then.
- A second call does not make the lock longer, so the limit of 120 seconds holds.
- 34 tests; 45 broken versions of the code each failed at least one of them. Nothing was tried in Hammerspoon.

## [2026-12-31] done | AutoQuit 0.1.0 quits named apps that were not used for a while
One file, `AutoQuit.spoon2/init.js`: four events of `hs.application` keep the time at which each named app left the front, and one timer waits for the first whose minutes are over.
- Looked at before: [AutoCloseApps](https://github.com/hugoh/AutoCloseApps.spoon2) 1.0.0 quits only apps without a window (or music players that are silent), needs Accessibility for that, looks every 10 minutes, counts the time in which the Mac sleeps, asks again at each look, and has no pause and no actions.
- "Is asked once" holds over a pause, but not over a reload of the config: the minutes start again then, and the app is asked once more.
- An app that keeps the Mac awake counts as used at the time it is looked at. So it is not quit in the minute in which the music stops, and nothing is polled.
- After a pause all minutes start again. Else every app would go at the moment the pause ends.
- A name that is wrong throws at `start()`; one that is only not installed is named in the console.
- No `commandLayer`: `bindings` and `showMessage` are enough. `apps` is not a simple property, so it stays in `init.js`.
Not tried in Hammerspoon.

## [2026-12-31] done | RichChooser 0.18.0: the look `alfred` is called `vivid`
Asked by the owner, and decided before: no names of other products (see "neutral names", 0.8.0). `alfred` was in 0.14.0 to 0.17.0, and 0.15.0 is on GitHub. Older entries here use the old name. Somebody who uses it gets an error that lists the looks. The look itself is the same: general shapes and colours of our own, with no picture or icon of another product.

## [2026-12-31] done | RichChooser 0.18.1: tab is only bound while there is a completion
Command Layer 0.123.0 draws with the Spoon and holds tab itself, so each opening put "failed to enable hotkey" into the console: `takeKeys()` bound tab at once and switched it off afterwards. Now it binds tab when a completion comes and gives it back when it goes. When somebody else has it, it asks once for each completion, and tab goes to the other one.

## [2026-12-31] decision | RichChooser 0.19.0: the default look is orange and gold
The owner wanted a view of our own as the default: a mix of amber, gold and copper, with an outline. It is in `standard`, with a highlight in bronze: a bright orange one was "too bright". `vivid` keeps its violet, moved a little towards blue so that it is not that of another product. The other looks are as before, since they build on the basic colours and not on `standard`.
Seen in the app as a demo, dark and light. Not seen: the menu of actions in these colours, and Command Layer with them. The cursor in the field stays blue, as macOS draws it.
On the highlight the matched letters, the description and a disabled row have colours of their own, by `selectedMatch` and `selectedDim`. A test holds the contrast of the texts at 4.5 or more.

## [2026-12-31] done | RichChooser 0.20.0: looks from themes for VS Code
Asked by the owner. `lookFromTheme(name)` reads the theme from VS Code or its extensions on this Mac, and `themes()` lists them. None is shipped: that would bring names and licences of others, and copies that get old.
- Themes leave much open. The rest is mixed from what they have, or is VS Code's default, which `compact` is near to. A text with a contrast below 3 gets another colour of the theme, or white or black.
- `selectedText`, `selectedDim` and `selectedMatch` work in every look now, also for key caps and the menu: a theme can put white text on a strong blue. `layers/rows.js` swaps them in, so no look has to describe its marks twice.
- All 19 themes of VS Code on this Mac can be read as looks. Themes in the old format (`.tmTheme`) cannot.
Seen on the screen: `standard` dark and light and `vivid` dark in their final colours, and looks from Dark Modern, Monokai and Solarized Light. Not seen: the menu of actions in the new colours. In two runs a chooser was closed or not there yet when its picture was taken; alone and in a repeated run it stayed open. The cause was not found, a click or another app that takes the keyboard would do it.

## [2026-12-31] done | The disco finds the beat of the music by itself, 0.13.0
Owner: "maybe we could ask spotify, or youtube. or i use FineTune as audio engin".
- Asking does not work. Spotify refuses the tempo to new apps (its forum, not tried); nothing was found for YouTube; the links of FineTune 1.9.0 set volume and mute only (read in the app).
- So `listen()` hears nine seconds of what the Mac plays. A small Swift program (`lib/listener/`) prints how hard something is hit, a hundred times a second, and `lib/tempo.js` finds the beat in these numbers. No sound is kept.
- It hears through ScreenCaptureKit, which uses the permission that ScreenText needs too. A process tap, as FineTune has one, needs a text in Hammerspoon's own Info.plist that 2.0.1 does not have.
- Measured on Apple's loops, whose tempo is known: 320 mixes of a drum loop with two others, each heard for 8 seconds. 311 got their tempo or its double, 9 got four thirds of it. Of those 311, 248 had the beat within 40 ms, half of them within 4 ms; the others are mostly between two beats. More weight for the bass did not help on mixes that were not used to choose it.
- Not known: how late a loudspeaker over Bluetooth or the network plays, which moves the dance by as much.

## [2026-12-31] finding | CommandLayer already plays its effects with ScreenEffects
Its log says so (the entry "KeyPanel and ScreenEffects are loaded, not shipped"): the person loads the Spoon, and the launcher lists its actions. The section in our roadmap was out of date and is gone.

## [2026-12-31] done | A horse race and a greyhound race, 0.14.0
Owner: "The galloping horse should maybe also have riders, so it would be like a horse race. Maybe also a dog race with wind hounds." `horserace` and `dograce` are one effect with two sorts of runners (`effects/races.js`); the horses without riders stay. A racehorse is the horse with more limbs on it. Each runner picks a new speed about once a second, so they overtake each other and nobody knows who wins.

## [2026-12-31] done | Groups that cross the screen are rows of a table, 0.14.1
Owner: "how complex is it now? For example, to define the greyhound race?", and "should we have a more generic collection implementation?".
- `actors/group.js` turns rows (which kinds, how many, how far apart, how high) into actors. Seven effects use it: horses, zoo, beaver, people, runners, races and chase. The first six went from 183 to 130 lines. In 1,500 runs of each, numbers, starts and heights are as before; only the horses are no longer able to start before the one in front of them.
- It is no collection type. A scene holds any mix of actors already, and what a group does together stays a part of its own: a flock, a meeting, dancers on a beat. To look at again when a third case has to act as one.
- `lowest` and `raised` in `sprites/outline.js` keep feet on the ground, for the rabbit and the greyhound. No shared gait for four legs: its settings would be as long as the drawings.

## [2026-12-31] finding | The beat finder heard a real song, and needed parts of a beat, 0.14.2
In Hammerspoon, with the owner's music: it hears without gaps (960 numbers each 0.02 seconds), and the disco started 11.4 seconds after `listen()`. Two of four hearings gave 120, two gave 150: the song hits ten times a second, which is 150 with four hits to a beat, but 120 with five fitted as well.
So a beat also has to fit its half and its quarter. On the same 320 mixes of Apple's loops as before, wrong tempos went from 9 to 0. Which half of the beat is the strong one is still not found better: that was no part of this.

## [2026-12-31] decision | A letter without a tile does nothing in KeyPanel
The owner's answer: "Nothing, as now". The panel takes all letters and digits while it is open, so such a letter reaches nobody. Turned down: closing the panel, and letting the letter reach the app in front.

## [2026-12-31] decision | Levels and key sequences stay outside KeyPanel
The owner's answer: "Stay outside". Whoever uses the panel shows the next tiles: `onPick` calls `update()`, and `onBack` goes up. Command Layer has levels of its own, so building them in would put the same logic in two places. To look at again when somebody wants to write menus with KeyPanel directly in a config.

## [2026-12-31] done | A held key types nothing into the app in front
The owner held `s` in the demo of KeyPanel 0.4.1 with an empty TextEdit document in front, and let it go. The document was "still empty". A key that repeats (`k` under Media) was not reported.

## [2026-12-31] done | A chooser gets its letters after `pause()`
The owner opened `demo("guide")` of KeyPanel 0.4.1, paused, with an `hs.chooser` over it: a typed `n`, which is also the key of a tile, appeared in the search field. Whether Escape then closed the chooser first and the panel after `resume()` was asked for, but not reported.

## [2026-12-31] done | First version of KeyPanel
Closed by the owner ("Yes, close it") at KeyPanel 0.4.1. The owner saw both looks in the app and named no change to them; a held key and a chooser after `pause()` work there. `npm test`: 1207 of 1207 tests pass, for all Spoons. Not tried in the app: a click beside the panel, and light and dark each on purpose.

## [2026-12-31] done | The README shows `standard` of RichChooser in its new colours
Taken with `npm run test:screen -- readme`, which now takes a picture of its menu of actions too. The menu looks right: the same outline, and a calmer brown for its highlight.

## [2026-12-31] done | The disco is on the beat more often, 0.15.0
All hits together tell exactly where a beat can be, but often as well between two beats, on a cymbal. The listener now also gives the middle sounds alone (560 to 2800 Hz: snares, claps), and they choose among four places in a beat. Of the 320 mixes, 286 have the beat within 40 ms, 251 before. The bass, all sounds with equal weight, and the change from bass drum to snare were no better.
`soundDelay` is for a loudspeaker that plays later than the Mac. The Mac does not tell how late that is, so the owner sets it by eye.

## [2026-12-31] done | The races have a finish, 0.16.0
A post comes up from the ground and sees whose nose is first over the line (`actors/finish.js`). It shows the number, throws confetti, and the cup flies to the winner: that is the `Prop` that people use for presents, so a jockey takes it into the hand and a greyhound into the mouth. The engine did not change.

## [2026-12-31] done | A concert, 0.17.0
`concert`: a singer, a guitar, a bass and drums on a stage that rolls in, with the crowd and the light of the disco. All are on the beat, and `listen("concert")` starts it in time with the music. The name on the stage is the setting `concert`, or `text`.
- An instrument is a thing like the trumpet. New: what a thing does can also move the legs and lean the body, as a gesture could before.
- The crowd is a file of its own now (`lib/crowd.js`), for both effects. `lights()` can do without the ball.
- The drums stand by the shoulders of who plays them: at fixed heights, the sticks went past them.

## [2026-12-31] done | Four more animals in the zoo, 0.18.0
A giraffe that bends its neck, a lion that roars, a kangaroo with a young one in its pouch, and a crocodile that snaps. Each is a file with its drawing and one row in `effects/zoo.js`. New in a row: `later`, as the slow ones walked in one heap.

## [2026-12-31] done | Fourteen tricks with the screen, and effects that start by themselves, 0.19.0
Asked by the owner after a look at what other tools have (Desktop Destroyer, After Dark, Neko): `balloons`, `hearts`, `blizzard`, `cat`, `rooftops`, `insects`, `spider`, `glass`, `termites`, `beer`, `mower`, `toasters`, `lasers`, `spotlight`. Tools that you hold yourself stay out, as an effect takes no clicks. The engine did not change.
- `actors/along.js`: someone who follows a way with a timetable. So a thread, a hole or cut grass can be drawn as a part at the time at which its maker is there. It came in place of path following, which Yuka has and our engine does not.
- A look can point its head wherever it goes (`heads`), for animals seen from above.
- `ledges.js` finds the upper edges of windows that can be seen. The windows are read once, when the effect starts, so an animal stays in the air when its window is moved.
- `start()` plays what is in `clock` at its time each day, and with `links` what a link asks for. Links are off at first, as a web page could open one.
- The toasters are our own drawing, not the ones of After Dark.

The picture in the README is what the canvases really showed (`imageFromCanvas()`), over two windows drawn by a script.

Checked: 640 tests of ScreenEffects, 637 of them that apply with Yuka in place of our engine too; 20 faults put in on purpose, 17 found, one more after a new check, and two that nobody would see. Longest delay on the MacBook's screen: 42 ms (insects), with the long effects played to their end, no window left. One run of the spider in the corner had three delays over 50 ms, up to 174; two more runs had none (31 and 28 ms), so the cause was elsewhere.
- A measurement that stopped after 8 seconds had missed that the large web took 26 seconds to spin. It takes 14 now, and the one in the corner 8. The link and the clock were tried in the app.

## [2026-12-31] decision | RichChooser 0.20.1: 20 points of the menu of actions are over the edge
The owner wanted it "a bit further to the right", cut at the golden ratio. Seen on the screen, 115 points of 300 outside were "too far", and the owner wanted it "slightly more to the right than before": 20 points, in place of 8. The canvas has as much room at the right as the menu needs, and the menu never leaves the screen at the right.

## [2026-12-31] done | RichChooser 0.21.0: a look as a picture
Asked by the session of Command Layer, for the owner's "settings preview". `picture(look, options)` gives an `HSImage` of the panel with its shadow, drawn by the same model and layers on a canvas that is never shown. No window, no keys, and an open chooser stays. The option `text` is drawn as text, since there is no native field.
- The icons of apps are HDR on macOS 27, and a picture with one of them was saved in HDR and looked pale. So it draws copies of the icons in ordinary colours.
- Seen for six looks, saved as PNG in Hammerspoon: 8 to 61 ms each, the first the slowest.

## [2026-12-31] done | Symbols in the colour of the look, and step 3 of the review; RichChooser 0.21.1, KeyPanel 0.4.2, CanvasElements 0.2.1
- The tint of KeyPanel is in `drawing/host/icons.js` now: `imageOf(icon, color)`. RichChooser gives it the colour of the text, on the highlight that of the highlight. Before, a symbol was white on white when the look was light and macOS dark. Seen as pictures in three looks, light and dark. An `HSImage` that somebody hands over keeps its own colour.
- `drawing/layers.js` has what the `compose` of RichChooser and KeyPanel had twice. `shapes.js` stays out of the entry: it is for the Spoons here.
- ScreenEffects got the two files and does not use them. Its version is not raised, since a branch of it is at 0.17.0 already.

## [2026-12-31] finding | RichChooser with unfinished input and for VoiceOver
Tried in the app with the dead key ¨ of the Swiss keyboard, which composes as an input method does, and by reading the accessibility tree.
- The native field takes unfinished input as it should, and tells its text only once it is finished. But our placeholder stays under it, and both are hard to read.
- Read in the code, not tried: while a text is unfinished, our event taps still take page up and page down, up on the first row and down on the last with `wrap`, and tab while there is a completion. A list of candidates needs these keys.
- The accessibility tree has the search field without a name, an empty list and an empty canvas. So VoiceOver can read what is typed, but no row and no highlight. `hs.speech.announce()` could say the highlighted row; macOS asks once whether Hammerspoon may control VoiceOver.

## [2026-12-31] done | RichChooser 0.21.2: unfinished letters
Asked by the owner after the finding above. While a letter is unfinished, the placeholder and the completion are gone, the menu of actions closes, and page up, page down, the arrow keys, tab and the keys of buttons and actions are given back.
- `lib/host/field.js` compares the text of the field in accessibility with the one it knows, every 0.05 s while the chooser is open. One look took about 0.1 ms. The field sends no events that could be used in place of that.
- Seen in the app with ¨ and u, and with ^. That the keys are given back is only tested against the fake `hs`. Not tried with a real input method.

## [2026-12-31] done | The documentation of RichChooser checked against the code; version 0.21.3
Asked by the owner. Wrong: `wrap` still said that an input method loses the arrow keys. Missing: the colours of the highlighted row, what `enabled: false`, `accessory` and `section` do, what a layer of one's own gets, and what each method of a chooser does. The README has a list of what it can do, an example of a small launcher, and a picture of `vivid`, made with `picture()`.
`tests/richchooser/docs.test.js` runs the examples, and fails when an option, a setting, a colour, a layer, a look or a method is not named in the documentation.

## [2026-12-31] decision | Text from the screen: TextCapture, no Spoon of our own
Owner: "Use TextCapture". `hugoh/TextCapture.spoon2` (MIT, 2026-12-30) lets a person draw an area and copies its text, so ScreenText 0.1.0 is taken out again. It is whole in commit cd265fd, never tried in Hammerspoon. It also gave the text back to a caller, read the whole screen and picture files, and read QR codes and barcodes: a reason to look at it again if one of these is needed.
The removal was merged only after 0.1.0 had been published. The owner was asked again, since a launcher could use the parts that TextCapture does not have, and chose TextCapture again.

## [2026-12-31] done | KeyPanel 0.4.3: documentation checked against the code
Asked by the owner. The examples and the statements were run against the stand-in. No behaviour changed.
- Misleading: `repeat` was described without saying that it needs `stay` or `leads`; alone it does nothing.
- Not said before: what the arrows, Return and a click on a tile do; that other keys go to the app in front; what `"away"` means; that `guide` shows no description; what the context of a layer has.
- The text in the README says now what it is good for. The page has examples for levels, a guide that waits, and drawing on tiles. `tests/keypanel/docs.test.js` runs all of them as they are written.
- The pictures of the README are drawn by `tests/screen/keypanel-pictures.js`, which the owner ran in the console of Hammerspoon: as RichChooser's `picture()`, on canvases that are never shown. It opens no panel and records no screen. After a change to the script or the Spoon, run it from another path, since Hammerspoon keeps loaded files by path.

## [2026-12-31] finding | Timers and KeyboardLock work in the app
Owner: "timers and keyboardlock works". Which parts were tried was not said, so the single tries stay open in ROADMAP.md.

## [2026-12-31] decision | RichChooser 0.22.0: a layout and a theme in place of a look
Owner: "I think we shouldn't have like look theme. Maybe they should be kind of the same thing, or it should be theme and layout. [...] Currently, this is really confusing." A look had sizes and colours, and a theme for VS Code took the place of its colours only. Now `layout` has the sizes and the parts, and `theme` all colours; neither can have what belongs to the other.
- Layouts: `standard`, `large`, `compact`, `plain`, and `spacious`, which was `vivid`. Themes of our own: Amber (from `standard`), Violet (from `vivid`) and Graphite, the grey that everything begins with. `themes()` lists them before those of VS Code.
- The default is `standard` with Amber, for every layout. The blue of `compact` and the lighter grey of `large` are gone: Dark Modern of VS Code and Graphite are near to them.
- A hard cut: `look`, `looks` and `lookFromTheme()` are gone, and the option `look` throws and names the new ones. `demo()` and `picture()` take one object of options. CommandLayer changes at the same time.
- Inside, "look" stays the word for both together, for one appearance: that is what layers get.
- A theme for VS Code is read once, by its name, as CommandLayer makes a chooser for each level.
- Seen as pictures from Hammerspoon: five layouts in Amber, Violet, Graphite and Dark Modern / Light Modern. In light Violet a matched letter on the highlight could not be seen, since `vivid` never marked one. Now a test asks for a contrast of 4 on the highlight in each theme of our own. Not tried: typing in the running app since the change.
- An extension of VS Code with a broken file is left out. Before, it took all themes for VS Code with it, and `themes()` threw.
- Not done: the same words in KeyPanel. The owner said yes to that as a later step.

## [2026-12-31] done | Fruit to slice in ScreenEffects, 0.20.0
The owner saw the fourteen tricks of 0.19.0 on screen: they look good, and the balloons called for a Fruit Ninja. `fruit` throws fruit up, and a quick move of the mouse through one cuts it along that move. It needs no click, so clicks still go to what is below. The mouse is read 15 times a second, so the way between two places counts, not the places.

Checked: 645 tests of ScreenEffects; 5 of 6 faults put in on purpose were found, and the last only changes how the drops shrink. Three runs on the MacBook's screen: longest delays 72, 37 and 50 ms. Only the first had any over 50 ms: three in a row, near the end.

## [2026-12-31] done | A surprise and a score for the fruit in ScreenEffects, 0.21.0
Asked by the owner as the last things before this version stays. `surprise` is a name that stands for any effect, also in a scene, in `clock` and in a link. It is never the same twice in a row, and it gets no options, since most effects refuse a `type` that is not theirs. The fruit ends with a sign such as "18 of 20", which does not come when none was cut.

Checked: 5 of 5 faults put in on purpose were found. On the MacBook's screen with a mouse that a script moved: the sign can be read, longest delay 34 ms.

## [2026-12-31] decision | A shorter README: a table, and each Spoon closed below it
Owner: "the readme is way too long", and it was "really hard to read", with previews, a list and a section for each Spoon.
- The table stays, as in the template and in other collections: it is what one scans. Below it each Spoon is a `<details>`, with its pictures, its text and its first example. The other examples are in the documentation.
- The heading is inside `<summary>`, so links such as `#richchooser`, which Command Layer uses, still work.
- Order and pictures are in `tools/readme.json`. What is for developers moved to `CONTRIBUTING.md`.
- `tools/generate-readme.js` differs from the template's now, so a change of it there has to be merged by hand.

## [2026-12-31] done | Pictures of twelve effects in the README
Asked by the owner: a selection of the best, in a collapsed section, not all 37. Pictures of about 10 KB from the running app, over made-up windows; small figures are shown larger.
They are three rows of `tools/readme.json`, in the closed part of ScreenEffects.

## [2026-12-31] decision | The README without a table, and with pictures below each title
Owner, on the README of ae46f6a: "At the moment it still seems like duplicated". So the pictures at the top and the table are gone. The version stands behind the title, the sentence of the table is below it, and the first pictures of a Spoon are always visible there. "Use one" is at the end. This replaces "The table stays" in the entry on the shorter README.

## [2026-12-31] decision | KeyPanel 0.5.0: a layout and a theme, with the themes of RichChooser
Asked by the owner, who said yes to "a layout, and the same themes as RichChooser". `tiles` and `guide` are the layouts, as they were; they never had colours of their own. The themes, the reader of those for VS Code and the rules of `extends` moved from RichChooser to `drawing/`.
- The default is Amber, as in RichChooser. The grey from before is near to Graphite, but the highlighted tile has a blue outline there, where it was grey.
- A theme has no names for tiles. KeyPanel takes `hover` for a tile, `line` for its border, `keycap` for a key and `accent` for the outline of the highlight, unless a theme names `tile`, `tileBorder`, `key` or `selectionBorder`. In Monokai hovering and the highlight have nearly the same colour, so a theme for VS Code brings its own `tile`.
- The highlighted tile takes `selectedText` and `selectedDim`, also for a symbol: in light Violet it would be black on violet.
- A hard cut, as in RichChooser: `look` and `looks` are gone, and `demo()` takes one object. CommandLayer changes at the same time.
- ScreenEffects and CanvasElements only get the new copy of `looks.js` and `layers.js`; nothing changes in them.
- `spoon.ownThemes` is a list for each Spoon, as each has its own copy: a theme of a person's own has to be added to both.
- Seen as pictures from Hammerspoon: both layouts in Amber, Violet, Graphite, Monokai and Light Modern, beside the list in the same themes. Not tried: keys and clicks in the running app since the change.

## [2026-12-31] decision | README: the order, and no picture for CanvasElements
Owner: KeyPanel comes after RichChooser and before ScreenEffects, and CanvasElements shows no picture. The sentence of a Spoon begins on a line of its own: GitHub makes a heading in `<summary>` an inline block, so the sentence stood behind the title (measured on the page).

## [2026-12-31] decision | VoiceInput 0.2.0: its display in the style of the other Spoons
Asked by the owner. The display is drawn with the shared core: the panel of KeyPanel (radius, border, shadow) and the themes of RichChooser, `Amber` by default, in light and dark. The new option `theme` takes what the others take.
- The red dot stays the same in each theme, since it says that the microphone is on. The grey one and the text before the first word have the colour `dim`.
- A theme that is not there throws in `listen()`, before the listening before it is cancelled.
- `lib/report.js` went: the shared core has the same one. `lib/drawing.js` is now `lib/panel.js`, beside the copy in `lib/drawing/`.

## [2026-12-31] decision | Timers: `1:30` and the work after a break
Owner: `1:30` stays a minute and a half, and the work after a break waits until you resume it.

## [2026-12-31] finding | How awesome-hs2 finds a Spoon
Read in its `CONTRIBUTING.md`, `catalog.py` and `manifests.py`. A search on the 1st and the 15th of each month takes public repositories with the topic `hammerspoon2-spoon` or `hammerspoon2`. A Spoon is `*.spoon2` at the top or in `Spoons/`, with an `init.js` and a `spoon.json` that has `name`, `author`, `version` and `description` as texts. A person then lists it with a category, when it is useful outside its author's own configuration. The text in the list is the `description`.
- All ten Spoons here fit, and the repository has the topic. `npm run lint` refuses a Spoon without one of the four fields.

## [2026-12-31] decision | RichChooser 0.23.0: a chooser over another one
Asked by the owner, for the actions of a row in the launcher: a small panel with a search field at its bottom. The option `over` opens a chooser over another one, which stays drawn and gives back the keyboard and its keys. It has the look of the menu of actions, and `menu.over` in a layout says what differs.
- The menu of actions got no search field of its own: RichChooser filters nothing, so the one who gives the rows has to know the text, and a second chooser has all of that already.
- `fieldAtEnd` puts the field below the rows, in any layout. The panel then gets lower from above, so that the field stays where it is.
- The other chooser goes away with this one, also for Escape. Opening it again takes 6 to 11 ms, so there is no second way to bring it back.

## [2027-01-01] decision | RichChooser 0.24.0: a grid of tiles
Asked by the owner, for icons and screenshots in the launcher: "keep it dry and stupid". The layout `grid` is a list with `columns: 6`; the rows, the marks and the field are those of a list.
- Up and down go by a line, to its last tile when it is shorter; the column is not remembered. Left and right go by one tile, also to another line. At the ends the highlight stays, as in a list, or goes round with `wrap`.
- All four arrow keys go through the event tap, which needs the Accessibility permission. Without it, up and down go by one tile.
- A row with `enabled: false` has a line of its own: in the launcher such rows are messages, often longer than a tile.
- `picked: true` is a check mark drawn by the layer `picked` as a `badge`, so themes and layouts have a say in it.
- The layouts of before draw the same: 360 combinations of layout, theme, appearance, menu and highlighted row gave equal elements, places and pages with the old and the new code. `npm run test:screen`: 63 of 63, on the lists only.
- The grid was seen in the app with sixteen apps, dark with 6 columns and light with 4 of 120 points: places, highlight, check marks, cut labels and matched letters are right. The icons of apps are blurred. No key was pressed in it.
- That run took 61 seconds and the runner waits 60, so it said "No result" although `result.json` in its folder was complete.

## [2027-01-01] done | RichChooser 0.24.1: sharp icons of apps in the grid
macOS gives the icon of an app with 32 points, and a canvas stretches what it gets. `imageOf` takes the size that an icon is drawn with, and makes a large copy of 128 points for one above 32.
- Seen in the app at 64 and 120 points: sharp, and the colours at three places differ by 1 of 255 at most, although the copy is no longer HDR. That was with a copy for every icon; the limit of 32 came after it, and tests show that the grid still gets the copies.
- A copy takes about 8 ms (median of 47 apps, measured outside Hammerspoon), once for each icon. So lists, whose icons have 32 points or less, go on without it, and so do the other Spoons.

## [2027-01-01] decision | VoiceInput 0.3.0: own words, clean-up and muting for dictation
Owner: "Build all three". The options are `words`, `replace`, `cleanUp` and `mute`, all off by default. `onResult` also gives `heard`, `language` and, when the clean-up did not work, `problem`.
- A history is not in the Spoon: whoever listens gets both texts and can keep them. So the Spoon still stores nothing.
- Muting, not pausing: pausing what plays needs a private interface of macOS.
- The model is never told the own words. In a try it put one of them where it did not belong.
- `words` does not change which recogniser is used, only which text is taken. So sentences without such a name keep the better text of the newer one.

## [2027-01-01] finding | What own words and the clean-up do, with computer voices
One run each, sound files made with `say`, invented sentences.
- Only DictationTranscriber uses `contextualStrings`, as Apple's page says: 10 of 14 names in place of 3. In SpeechTranscriber it changed nothing. No clear slowdown.
- Without the name of the language, Apple's model answered 2 of 6 German texts in English; with it, none.
- "Keep the speaker's own words and their order" in the instruction brought the new words in eight texts from 10 to 4. A stricter sentence was no better (8).
- It often leaves a spoken correction as it is ("to Tuesday no wait to Wednesday").
- A sentence took 1.6 to 2 seconds from the start of a sound file to the cleaned text.

## [2027-01-02] decision | ScreenEffects 0.22.0: the action Banner asks for its text
Owner: it should ask each time and have a set of presets; a banner that only says "Happy Birthday" makes no sense.
- The action in `bindings` asks through the launcher when that has loaded the Spoon, else in a dialog. So the launcher shows one row for it, not one that asks and one that does not, and its contract stays as it is.
- The presets are a setting of the launcher, `screeneffects.banners`. The dialog has only the setting `banner` in its field.
- `play("banner")` without a text still takes the setting `banner`: a scene, a link and the clock cannot ask.

## [2027-01-02] decision | RichChooser 0.25.0 writes a panel as an SVG
Asked by the owner for the documentation of CommandLayer: pictures of the launcher that are made when its website is built, and a helper in RichChooser for it, no Spoon.
- `svg()` takes what `picture()` takes, and steps. `lib/still.js` has what both share: the elements of a panel that is not opened.
- It is pure and works in Node, so widths come from a table (`lib/widths.js`, read from SFNS.ttf). Above 17 points the font sets letters closer: a text has 0.902 of the width at 24 points, and 0.88 at 28.
- Simpler than the screen: no shadow, and plain icons unless the caller gives drawings.
- Beside `picture()` on the Mac with seven rows: the places, sizes and colours look the same. Compared by eye, in Chrome.
- 0.25.1: an app is a coloured tile with its first letter, as its real icon needs a Mac and is not ours to give on, and the key that is pressed next stands below the panel. The pictures should show what something does, and the code for them should stay small (owner).

## [2027-01-02] decision | A Spoon says itself what it does in Command Layer
Asked by the owner: the website of Command Layer should keep nothing about a Spoon. The comment at the top of `lib/commandlayer.js`, or of one file in `lib/commandlayer/`, is the text of its page there, in Markdown with the headings of a plugin of the launcher: "Before you start", then any other. MediaStack 0.2.1, ScreenEffects 0.22.1, Timers 0.1.1 and WiiM 0.3.1 have one. For a Spoon without it the page takes the start of the overview in `init.js`.

## [2027-01-02] done | RichChooser 0.26.0 leaves Tab to somebody else
Asked by the owner, for the completion in CommandLayer. The launcher has Tab as a hotkey of its own, so RichChooser was refused it at each completion, and Hammerspoon reports every refusal. With `takesTab: false` the completion is only drawn.

## [2027-01-02] done | RichChooser 0.27.0: rows with a checkbox
Owner: "having checkbox sound like a feature a rich choose rcould use".
- A row with `checked` as `true` or `false` has a checkbox, in every layout without a change to it. Return and a click call `onCheck(row, checked)` and the list stays open. The caller keeps the ticks, as it keeps the rows.
- A modifier with Return picks the row as always, so a list needs no second key of its own to finish.
- Return leaves the list open only with native rows that have `valid: false`: `hs.chooser` then calls `onInvalid`.
- The box is filled with the colour of the text, and its tick has the colour behind the row, so it can be read in each theme as the text can.
- A layout can place it with the mark `{ checkbox: "checked" }`. A tile has it in its corner.

## [2027-01-02] done | RichChooser 0.28.0: the option rowKeys
Owner: "we could make it an option also in RichChooser ? since the nrmal Chooser offers it ?"
- The native field takes ⌘1 to ⌘0 itself (`ChooserCommand.swift`, 2.0.1), so they worked already, but nothing showed them, and the pick looked like ⌘Return: `currentModifiers()` has `cmd` for both, and no call says which key is down.
- So a row with a checkbox was picked in place of ticked. The chooser now takes the ten keys as hotkeys with `rowKeys: true`, and by itself when one of the first ten rows has a checkbox.
- `rowKeys: false` is for whoever has the keys already, as CommandLayer does: Hammerspoon reports each refused hotkey.

## [2027-01-02] decision | RichChooser 0.29.0: an SVG in place of picture()
Owner: "we could maybe even drop the picture, this additional helper, and only keep SVG", then "Build it".
- `svg()` has `realIcons` (macOS's icons as PNG data) and `shadow`. Both are off for a web page: real icons belong to their makers, and seven of them have about 540 KB.
- Compared in Hammerspoon, six pairs of layout and theme, median of 9, each with text and real icons: `picture()` as a PNG at 0.6 of its size 36 to 43 ms, `svg()` 0 to 1 ms. The first one takes 49 ms, as the icons are encoded once.
- Beside each other in Chrome, large, standard and spacious: the same places, icons and shadow, and sharper texts. Measured in Amber, dark: a filter on the panel gave it 28 28 22 in place of 31 27 24, in WebKit also with `color-interpolation-filters="sRGB"`. So the shadow is a shape of its own behind the panel.
- A hard cut: `picture()` is gone. Only the settings preview of CommandLayer used it. Who needs a PNG has none from a script now.

## [2027-01-02] done | The pictures of the effects are in ScreenEffects, for its page on Command Layer's website; ScreenEffects 0.22.2
They were in `pictures/screeneffects/`, where only the README could show them. `lib/commandlayer.js` has an example that ends with the confetti (`result pictures/effects/confetti.jpg`), and a table of six others. The choice for the README is still in `tools/readme.json`.

## [2027-01-02] done | RichChooser 0.30.0: svg() without a caret
For the gallery of themes in the settings window of CommandLayer: with 20 and more SVGs on one page, as many carets would blink. `caret: false` leaves it out.

## [2027-01-02] done | RichChooser 0.31.0: svg() draws a panel over a list
For the README of CommandLayer and its examples, where `cmd+k` opens the commands on a row over the list. `over` in `svg()` has the options of the list below, as there is no chooser that is open. It is placed as on the screen, by `placeMenu()`.

## [2027-01-02] done | RichChooser 0.31.1: a chooser behind another one still shows its text
Owner, on the commands of a row in the launcher: "right arrow somehow hides the text". The native field shows the text and was put away with the keyboard, so the panel behind had an empty field. `rest()` now draws the text once, as `svg()` does.
