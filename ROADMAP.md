# Roadmap
Small, reusable Spoons for Hammerspoon 2.

## In progress
- [ ] [First version of RichChooser](#first-version-of-richchooser) (owner)
## Todo
- [ ] [CommandLayer draws with RichChooser](#commandlayer-draws-with-richchooser)
- [ ] [First version of ScreenEffects](#first-version-of-screeneffects) (owner)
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

### ScreenEffects

#### First version of ScreenEffects
done when: the owner has seen each effect on screen and says what to change (owner)
- [x] confetti, fireworks, snow, rain, thunder and emoji, taken from CommandLayer
- [ ] each effect looks as in CommandLayer and runs smoothly
- [ ] two effects at once run smoothly, and clicks go through to the app below
- [x] `stop()` in the middle of four effects leaves no window
- [ ] a reload of the config in the middle of an effect leaves nothing on the screen
- [ ] emoji without stalls: 70 texts that move hold Hammerspoon up; try pictures of the signs in place of texts
- [ ] an effect on a second screen, with `screen`, fills that screen

#### An engine for moving actors
done when: the owner has seen birds, horses and the beaver and says what to change (owner)
- [x] our own engine in two dimensions with the names and structure of Yuka, behind one file, so that Yuka can take its place (`ScreenEffects.spoon2/lib/engine/README.md`)
- [x] sprites, actors and scenes on top of it, a fixed time step
- [x] a flock whose birds react to each other, horses, a beaver that shows its face when it slaps its tail
- [ ] the mouse: birds fly away from the pointer
- [ ] the beaver startles the birds: the first use of messages between actors

#### People with a banner
done when: `play("banner", { text: "Happy Birthday" })` can be read on screen in each type (owner)
- [x] a person that walks, and texts that read from the left, also when they walk to the left
- [x] types: a letter for each walker, a cloth between two people, a cloth that a plane pulls

#### Humans
done when: the owner has seen people, the banner with its band, and says what to change (owner)
- [x] women, men and children who walk, wave, or use a thing: a sign, a pole, a drum, a trombone, a trumpet
- [ ] things that leave the hand: put down, handed over, thrown
- [ ] idea of the owner: a demonstration in cartoon style, with slogans on signs, police with shields, and some who throw stones; needs things that fly on their own, and messages for who gets hit or ducks

#### Effects together
done when: one call plays several effects, each at its time (owner)
- [x] a list in place of a name, with the time at which each one starts; thunder still never overlaps with itself
- [ ] a start that waits for something, such as confetti when the banner is in the middle

#### Actors from free sets of pictures
A proposal, not decided. done when: the owner says yes to a set, or no (owner)
- [ ] a sprite made of pictures: its frames switch and do not blend
- [ ] measure how smoothly `hs.canvas` switches pictures
- [ ] open one pack of each candidate and check its size, frames and licence (`devdocs/log.md`, 2026-12-31)

- Q: Do we want actors from sets of pictures beside our own drawings?
  - why: they bring many actors at once, but in another style, and most sets need credits
  - answer so far: test GameArt2D; "would be nice if it worked" (owner, 2026-12-31)
  - options: only our own drawings | LPC, pixel art with people, horses, birds, cats and dogs | GameArt2D, smooth game characters
  - proposed: only our own drawings for now, as pixel art does not fit them; try one GameArt2D pack if more actors are wanted

#### CommandLayer plays its effects with ScreenEffects
A proposal, not decided. done when: the owner says yes or no (owner)
- [ ] CommandLayer ships a copy of `ScreenEffects.spoon2` and records its commit, as planned for RichChooser
- [ ] `host.effects.play(name, text)` stays, and calls `play(name, { text })` of the copy, so no plugin and no user setting changes
- [ ] its own drawing code in `host/services/effects.js` and the tests of it go
