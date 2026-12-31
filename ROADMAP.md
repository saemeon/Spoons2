# Roadmap
Small, reusable Spoons for Hammerspoon 2.

## In progress
- [ ] [First version of RichChooser](#first-version-of-richchooser) (owner)
## Todo
- [ ] [CommandLayer draws with RichChooser](#commandlayer-draws-with-richchooser)
- [ ] [First version of Effects](#first-version-of-effects) (owner)
## Review
## Ideas
- Looks for Alfred and Spotlight: rows with two lines, a detail pane.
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
- [ ] a text longer than the field, and a text given to `show()`: the field selects it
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
- [ ] scroll events in `hs.canvas`
- [ ] several styles in one text of `hs.canvas`

### Effects

#### First version of Effects
done when: the owner has seen each effect on screen and says what to change (owner)
- [x] confetti, fireworks, snow, rain, thunder and emoji, taken from CommandLayer
- [ ] each effect looks as in CommandLayer and runs smoothly
- [ ] two effects at once run smoothly, and clicks go through to the app below
- [x] `stop()` in the middle of four effects leaves no window
- [ ] a reload of the config in the middle of an effect leaves nothing on the screen
- [ ] emoji without stalls: 70 texts that move hold Hammerspoon up; try pictures of the signs in place of texts
- [ ] an effect on a second screen, with `screen`, fills that screen

#### An engine for moving creatures
done when: the owner has chosen the format, and birds and a horse are effects in it (owner)
- [x] a trial with birds and a horse, `trials/actors/`
- [ ] the player uses one timer for all changes
- Q: How are the views of a creature given?
  - why: it decides how much work a new creature is, and who can add one
  - options: a function that draws a phase | a list of drawn views | both, a list being turned into a function
  - proposed: both, a list being turned into a function

#### CommandLayer plays its effects with Effects
A proposal, not decided. done when: the owner says yes or no (owner)
- [ ] CommandLayer ships a copy of `Effects.spoon2` and records its commit, as planned for RichChooser
- [ ] `host.effects.play(name, text)` stays, and calls `play(name, { text })` of the copy, so no plugin and no user setting changes
- [ ] its own drawing code in `host/services/effects.js` and the tests of it go
