# Roadmap
Small, reusable Spoons for Hammerspoon 2.

## In progress
- [ ] [First version of RichChooser](#first-version-of-richchooser) (owner)
## Todo
- [ ] [CommandLayer draws with RichChooser](#commandlayer-draws-with-richchooser)
## Review
## Ideas
- A look for Alfred, and a detail pane.
- A grid of tiles.
- Voice as a second source of the text, with the unfinished part in grey.
- Glass behind the panel: `hs.canvas` has none.

## Topics

### RichChooser

#### First version of RichChooser
done when: the owner has used the demo in both looks and says what to change (owner)
- [x] field, list, sections, separators, matched letters, keys, footer, completion, mouse, wheel
- [x] looks `raycast` and `vscode`, light and dark
- [ ] an input method (Japanese, Chinese) and VoiceOver
- [x] a text longer than the field, and the caret behind a text given to `show()`
- [x] a logo in the header, and keys that run the footer's buttons
- [x] rows described as data (slots and marks), and a look `spotlight` made only of data
- Q: Do header and footer get slots and marks too?
  - why: step 2 of `devdocs/design-core.md`; the rows took more code, not less, so it should pay off
  - options: do it now | wait until a look needs another header or footer
  - proposed: wait
- Q: Do we build a small menu of actions on ⌘K?
  - why: ⌘K only calls `onButton` now; a second chooser closes the first one
  - options: no | one list of actions for the highlighted row, with arrow keys, Return and Escape | also nested menus and forms
  - proposed: one list; it needs rules for the keys and the typed text while it is open
- Q: Does scrolling feel right on a trackpad?
  - why: an event gives whole lines, and we take a line for 10 points; slow movements can give no line at all
  - options: keep 10 | another number | ask Hammerspoon for the exact distance
  - proposed: try the demo, then name a number
- Q: What does Return do when there are no rows, or none yet?
  - why: the native field closes then, and `onDismiss` is called
  - options: keep it | stay open, as VS Code and Raycast do
  - proposed: stay open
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
