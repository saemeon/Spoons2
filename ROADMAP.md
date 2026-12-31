# Roadmap
Small, reusable Spoons for Hammerspoon 2.

## In progress
- [ ] [First version of RichChooser](#first-version-of-richchooser) (owner)
## Todo
- [ ] [CommandLayer draws with RichChooser](#commandlayer-draws-with-richchooser)
## Review
## Ideas
- A detail pane.
- A grid of tiles.
- Voice as a second source of the text, with the unfinished part in grey.
- Glass behind the panel: `hs.canvas` has none.

## Topics

### RichChooser

#### First version of RichChooser
done when: the owner has used the demo in both looks and says what to change (owner)
- [x] field, list, sections, separators, matched letters, keys, footer, completion, mouse, wheel
- [x] looks `standard` and `compact`, light and dark
- [ ] an input method (Japanese, Chinese) and VoiceOver
- [x] a text longer than the field, and the caret behind a text given to `show()`
- [x] a logo in the header, and keys that run the footer's buttons
- [x] rows described as data (slots and marks), and a look `large` made only of data
- [ ] one run of `npm run test:screen -- settings` that goes to its end
- Q: Do RichChooser and KeyPanel get one shared drawing core?
  - why: asked by the owner. Both have layers, looks, a framed box, key caps, icons and a report of their own, and need the same settings. It reopens the decision of 2026-12-31 to wait until the same fix was needed twice or a third Spoon draws panels; VoiceInput draws only a box, a dot and a text, but `borderWidth` was needed in both
  - size: about 100 lines of the drawing code are the same in both now (shapes, icons, report, looks, surface, layers); CommandLayer's adapter requires three inner files of KeyPanel
  - options: no, copies and a test | the elements in RichChooser first, in a folder that needs no other file, and shared when KeyPanel takes them | a folder that the build copies into each Spoon now | a Spoon that the others need
  - proposed: the elements in RichChooser first, ready to be shared. After the merge, a small shared folder of helpers: shapes, report, the panel box, the merging of looks, icons and tint. Marks and slots stay here until KeyPanel needs them
  - to know: the copies must be in `lib/drawing/`, since CommandLayer copies only `lib/`; a script of its own with a check makes them, not `tools/build.js`; a mark gets a box, and each Spoon decides where the box is
  - the owner's aim: the Spoons share one structure, and the core grows when a Spoon meets something it cannot describe. It covers what an object is, also for the actors of ScreenEffects, and not how it is placed or moves
  - a way to do it: an object is a list of layers in its own coordinates, from 0, 0; RichChooser and KeyPanel place it, ScreenEffects moves it. A `canvas` element of `hs.canvas` can hold such a list and casts one shadow for all of it (read in the app's source, `drawNestedCanvas`; not tried, and the cost while it moves is not measured)
- Q: Do buttons, key caps and badges become elements with settings, and footer and field line slots?
  - why: the owner wants to be able to rebuild looks they know, with round buttons, key caps with an outline and a floating footer; see "Step 2" in `devdocs/design-core.md`
  - options: only the elements | elements, then footer and field line | wait
  - proposed: elements, then footer and field line
- [x] a menu of actions for the highlighted row on ⌘K
- Q: What does typing do while the menu is open?
  - why: it closes the menu and goes on in the search field now; in Raycast it filters the actions
  - options: keep it | filter the actions, which needs the field for a second text
  - proposed: keep it, as long as the menus are short
- Q: Does scrolling feel right on a trackpad?
  - why: an event gives whole lines, and we take a line for 10 points; slow movements can give no line at all
  - options: keep 10 | another number | ask Hammerspoon for the exact distance
  - proposed: try numbers with `scrollSpeed`, then name one for the default
- Q: What does Return do when there are no rows, or none yet?
  - why: the native field closes then, and `onDismiss` is called
  - options: keep it | stay open, as VS Code and Raycast do; `stayOpenWhenEmpty` does that now, but not by default
  - proposed: stay open by default
- Q: Is a dark rim around the typed text acceptable in light mode?
  - why: macOS draws the shadow of a clear window around its letters, and Hammerspoon has no switch for it
  - options: accept it for now | ask Hammerspoon for a switch | draw the text ourselves, which hides what an input method composes
  - proposed: ask Hammerspoon for a switch

#### CommandLayer draws with RichChooser
done when: a presenter in CommandLayer draws its lists with RichChooser, and the setting switches back
- [ ] a script that copies a version into CommandLayer and records the commit

#### Requests to Hammerspoon
done when: each is proposed or dropped (owner)
- [ ] a chooser without its shadow, its line below the field and its magnifying glass, or better: a text field in `hs.canvas`
- [ ] scroll events in `hs.canvas`, and the exact distance in the scroll events of `hs.eventtap`
- [ ] the documentation of `scrollWheel()`: negative scrolls down, not positive
- [ ] to Spoons2Template: `tools/build.js` did not rebuild the declarations of a changed file; the fix and its test are here
- [ ] a colour for symbol images in `hs.canvas`
- [ ] several styles in one text of `hs.canvas`
