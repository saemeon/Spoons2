# Roadmap
Small, reusable Spoons for Hammerspoon 2.

## In progress
- [ ] [First version of RichChooser](#first-version-of-richchooser) (owner)
- [ ] [First version of KeyPanel](#first-version-of-keypanel) (owner)
- [ ] [First version of VoiceInput](#first-version-of-voiceinput) (owner)
- [ ] [First version of ScreenEffects](#first-version-of-screeneffects) (owner)
## Todo
- [ ] [CommandLayer draws with RichChooser](#commandlayer-draws-with-richchooser)
- [ ] [CommandLayer draws with KeyPanel](#commandlayer-draws-with-keypanel)
- [ ] [CommandLayer listens with VoiceInput](#commandlayer-listens-with-voiceinput)
- [ ] [Publish the collection](#publish-the-collection) (owner)
- [ ] [WiiM on a real speaker](#wiim-on-a-real-speaker) (owner)
- [ ] [Both callers use WiiM](#both-callers-use-wiim)
## Review
## Ideas
- A detail pane.
- A grid of tiles.
- Voice as a second source of the text, with the unfinished part in grey.
- Glass behind the panel: `hs.canvas` has none.
- KeyPanel, from hs_menu-gt: `rows` as a function that is asked at each opening; a second action for a held key; capital letters, `space` and signs as keys.

## Topics

### Collection

#### Publish the collection
done when: the first push is out, both Spoons install from GitHub, and awesome-hs2 lists them or the owner drops that (owner)
- [x] the public repository, its topic `hammerspoon2-spoon`, and GitHub Pages for the documentation
- [x] the first push; the checks on GitHub pass and the documentation is online
- [ ] install both with `hs.spoons.use()` and `source: "saemeon/Spoons2"`
- [ ] a picture of KeyPanel in the README, taken in the app
- Q: Shall the entry be proposed to awesome-hs2 as a pull request?
  - why: its own search finds the repository by the topic, twice a month
  - options: wait to be found | a pull request with RichChooser and KeyPanel under `building-blocks`
  - proposed: wait to be found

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
- [ ] to Spoons2Template: the documentation page put lists and code in a setting's description on one line; the fix and its test are here
- [ ] a colour for symbol images in `hs.canvas`
- [ ] several styles in one text of `hs.canvas`

### KeyPanel

#### First version of KeyPanel
done when: the owner has used the demo in both looks and says what to change (owner)
- [x] tiles, keys, highlight, mouse, delay, looks `tiles` and `guide`, light and dark
- [x] the owner tried the demo of 0.2.0 in the app: it looks right (2026-12-31)
- [x] 0.2.0: sharp symbols, keys that wait until they are let go, `pause()` and `resume()`
- [ ] try in the app: a held key types nothing into the app in front, and a chooser gets its letters after `pause()`
- Q: What does a letter without a tile do?
  - why: the panel takes all letters and digits, so such a letter reaches nobody
  - options: nothing | close the panel | reach the app in front
  - proposed: nothing, as it is now
- Q: Do levels and key sequences stay outside the Spoon?
  - why: `onPick` calls `update()` with the next rows, and `onBack` goes up
  - options: outside | inside
  - proposed: outside, as it is now

#### CommandLayer draws with KeyPanel
done when: its presenters `keyPanel` and `keyGuide` use the Spoon, and `host/keypanel.js` is only an adapter
- [x] colours of `quickOpen.style` as a look
- [x] its icons `fileType`, `font` with `glyph`, and `fallback`, which `host/icons.js` does not know; the Spoon takes an `HSImage` too, but tints only its own symbols
- [x] `escape: false` in KeyPanel 0.3.0, since CommandLayer has that key as a hotkey while it is open
- [x] CommandLayer copies 0.3.0 and uses the option (its commit 04bb2c1)
- [ ] the width of the border as a value of the look; CommandLayer replaces the layer `panel` for it

### VoiceInput

#### First version of VoiceInput
done when: the owner has spoken to the demo and says what to change (owner)
- [x] listening, live text, other readings, languages, the build, a display to replace, finish and cancel
- [ ] try in the app, with the microphone: `demo()`, a held key, escape, a pause, a refused microphone, a reload while it listens
- [ ] how the display looks on the screen

#### CommandLayer listens with VoiceInput
done when: its plugin `voice` uses a copy of the Spoon, and `lib/listen.swift` is gone there
- [ ] the owner agrees to the proposal in `devdocs/voiceinput.md`

### ScreenEffects

#### First version of ScreenEffects
done when: the owner has seen each effect on screen and says what to change (owner)
- [x] confetti, fireworks, snow, rain, thunder and emoji, taken from CommandLayer
- [ ] each effect looks as in CommandLayer and runs smoothly
- [x] two effects at once run smoothly, and clicks go through to what is below
- [x] `stop()` in the middle of four effects leaves no window
- [x] a reload of the config in the middle of an effect leaves nothing on the screen
- [x] emoji without stalls, as pictures in place of texts
- [x] an effect on a second screen, with `screen`, fills that screen

#### An engine for moving actors
done when: the owner has seen birds, horses and the beaver and says what to change (owner)
- [x] our own engine in two dimensions with the names and structure of Yuka, behind one file, so that Yuka can take its place (`ScreenEffects.spoon2/lib/engine/README.md`)
- [x] sprites, actors and scenes on top of it, a fixed time step
- [x] a flock whose birds react to each other, horses, a beaver that shows its face when it slaps its tail
- [x] the mouse: birds fly away from the pointer
- [x] the beaver startles the birds, with a message between actors

#### People with a banner
done when: `play("banner", { text: "Happy Birthday" })` can be read on screen in each type (owner)
- [x] a person that walks, and texts that read from the left, also when they walk to the left
- [x] types: a letter for each walker, a cloth between two people, a cloth that a plane pulls

#### Humans
done when: the owner has seen people, the banner with its band, and says what to change (owner)
- [x] women, men and children who walk, wave, or use a thing: a sign, a pole, a drum, a trombone, a trumpet
- [x] emoji as things to hold and to throw
- [x] a demonstration with slogans, police with shields, tomatoes that burst and stones that bounce off
- [x] things that are handed over, put down and picked up: `gift`, with a small set of things (`lib/kinds/props.js`)
- [x] people like paper cut-outs, with large round heads: `style: "paper"`
- [ ] banners that look nicer (owner)
- [ ] signs, flags and the megaphone as things of their own, like a present, so that they can be dropped and passed on; instruments and shields stay with the one who uses them (log 2026-12-31) (owner: yes or no)

#### Effects together
done when: one call plays several effects, each at its time (owner)
- [x] a list in place of a name, with the time at which each one starts; thunder still never overlaps with itself
- [x] a start that waits: until the effect before is in the middle, or is over

#### Actors from free sets of pictures
done when: the owner has seen the cat and the dog and says whether more of that kind should come (owner)
- [x] a sprite made of pictures, and a dog that chases a cat (Cat & Dog by pzUH, CC0)

#### CommandLayer plays its effects with ScreenEffects
done when: the owner says yes or no to this proposal (owner)
- [ ] CommandLayer ships a copy of `ScreenEffects.spoon2` and records its commit, as planned for RichChooser
- [ ] `host.effects.play(name, text)` stays, and calls `play(name, { text })` of the copy, so no plugin and no user setting changes
- [ ] its own drawing code in `host/services/effects.js` and the tests of it go

### WiiM

#### WiiM on a real speaker
done when: each line was tried on a speaker, with the owner's yes, since a command can change what plays (owner)
- [x] the state is right for the optical input; volume steps, mute and unmute arrive
- [ ] it is found with Bonjour from Hammerspoon, and the state is right for Wi-Fi, HDMI and Line In
- [ ] a volume key that repeats feels as quick as today: the first step reads five answers, not one (about 170 ms instead of 80 ms, measured outside Hammerspoon)
- [x] what a speaker answers to a command it does not know: `unknown command`
- [ ] what a speaker answers to `restart()`
- [ ] how long a speaker that is off takes to be told so

#### Both callers use WiiM
done when: the speaker code exists once (proposal, not decided)
- [ ] CommandLayer's plugin `wiim` ships a copy and keeps its panel, commands, settings and context keys. Its parsing, requests, state and `host/services/network.js` go: nothing else uses that file
- [ ] the private media control keeps its keys, their target and the volume on screen, drawn from `onState`. Its search, requests, parsing and adding up of steps go
- Q: Do the plugin's commands take the Spoon's words for repeat and output?
  - why: a key of a person's own may hold the speaker's number today, such as `-1` for Repeat All
  - options: words, and the old numbers are translated in the plugin | words only | numbers, translated to words in the plugin
  - proposed: words, and the old numbers are translated in the plugin
