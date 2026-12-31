# Roadmap
Small, reusable Spoons for Hammerspoon 2.

## In progress
- [ ] [First version of RichChooser](#first-version-of-richchooser) (owner)
- [ ] [First version of KeyPanel](#first-version-of-keypanel) (owner)
- [ ] [First version of CanvasElements](#first-version-of-canvaselements) (owner)
- [ ] [First version of VoiceInput](#first-version-of-voiceinput) (owner)
- [ ] [First version of ScreenEffects](#first-version-of-screeneffects) (owner)

## Todo
- [ ] [CommandLayer draws with RichChooser](#commandlayer-draws-with-richchooser)
- [ ] [CommandLayer draws with KeyPanel](#commandlayer-draws-with-keypanel)
- [ ] [Publish the collection](#publish-the-collection) (owner)
- [ ] [WiiM on a real speaker](#wiim-on-a-real-speaker) (owner)
- [ ] [Both callers use WiiM](#both-callers-use-wiim)
- [ ] [First version of MediaStack](#first-version-of-mediastack) (owner)
- [ ] [MediaStack changes something](#mediastack-changes-something)
- [ ] [First version of ScreenText](#first-version-of-screentext) (owner)
- [ ] [First version of Timers](#first-version-of-timers) (owner)
- [ ] [First version of KeyboardLock](#first-version-of-keyboardlock) (owner)
- [ ] [First version of AutoQuit](#first-version-of-autoquit) (owner)

## Review
## Ideas
- **Spoons that could come next.** The owner picks. Plugins of the launcher are planned in the [roadmap of Command Layer](https://github.com/saemeon/CommandLayer.spoon2/blob/main/ROADMAP.md).
  - Medium: a colour picker, which copies the colour under the pointer in the form you use.
  - Decided against: a hyper key. Keep Awake as a Spoon of its own: not now.
- A detail pane.
- A grid of tiles.
- Voice as a second source of the text, with the unfinished part in grey.
- Glass behind the panel: `hs.canvas` has none.
- MediaStack: Prowlarr, Bazarr and Overseerr. A notice when a film or episode is ready; slower downloads while someone watches Plex; a warning when a service reports a problem.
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
- [x] one run of `npm run test:screen -- settings` that goes to its end
- [x] look at the menu of a short panel (picture 18 of the part `looks`)
- [x] a shared core for RichChooser and KeyPanel, see `devdocs/drawing.md`; key caps and badges are elements with settings
- [x] ScreenEffects draws with the shared core; signs, flags, texts and emoji are drawn once as pictures, and 30 signs do not stall
- [x] the footer and the line of the search field as slots, round buttons with icons, and a footer that floats; see "Step 2" in `devdocs/design-core.md`
- [x] a menu of actions for the highlighted row on ⌘K
- [x] typing while the menu is open closes it and goes on in the search field
- [x] scrolling on a trackpad: 10 points a line felt right to the owner; smooth slow scrolling needs the exact distance from Hammerspoon
- [x] Return without rows leaves it open, unless `stayOpenWhenEmpty` is false
- [ ] the dark rim around the typed text in light mode: it goes when Hammerspoon has a switch for the shadow; the request is drafted in `devdocs/hammerspoon-requests.md`
- [x] steps 1 and 2 of the review of the core: a mark is made once, and the header is made of slots; see "Review" in `devdocs/design-core.md`
- [x] `text` and `row` of `drawing/` in place of `label` and `beside`
- [x] feel whether typing is fast enough now, on the owner's own fingers; the time from key to letter was not measured
- [x] the look `vivid`: the owner likes it
- [x] `standard` in orange and gold with an outline and a bronze highlight, as the look of our own; `vivid` in a violet of its own
- [x] a look made from a theme for VS Code, by its name
- [ ] take the picture of `standard` for the README again, in the new colours
- [ ] step 3 of the review: what `layers/index.js` has in common with KeyPanel, and which helpers of `drawing/` are public

#### CommandLayer draws with RichChooser
done when: a presenter in CommandLayer draws its lists with RichChooser, and the setting switches back
- [x] a presenter in CommandLayer 0.123.0, chosen with `quickOpen.presenter`; it uses the loaded Spoon, so no script copies a version
- [ ] see in the app that the launcher opens without a message about tab, with RichChooser 0.18.1

#### Requests to Hammerspoon
done when: each is proposed or dropped (owner)
- [ ] drafted in `devdocs/hammerspoon-requests.md`, not posted: a switch for the shadow of `hs.chooser`, and the exact distance of a scroll event
- [ ] a chooser without its shadow, its line below the field and its magnifying glass, or better: a text field in `hs.canvas`
- [ ] scroll events in `hs.canvas`, and the exact distance in the scroll events of `hs.eventtap`
- [ ] the documentation of `scrollWheel()`: negative scrolls down, not positive
- [ ] to Spoons2Template: `tools/build.js` did not rebuild the declarations of a changed file; the fix and its test are here
- [ ] to Spoons2Template: the documentation page put lists and code in a setting's description on one line; the fix and its test are here
- [ ] a colour for symbol images in `hs.canvas`
- [ ] several styles in one text of `hs.canvas`

### CanvasElements

#### First version of CanvasElements
done when: the owner has seen the demo in the app and settled the name (owner)
- [x] the shared core as a Spoon, with `show`, a gallery and documentation
- [x] see `demo()` in the app, in light and dark
- [x] 0.2.0: `text` that knows its width, `row`, `column`, a box around content, a bar, recipes; what comes later is in `devdocs/elements-scope.md`
- [x] see `demo()` of 0.2.0 in the app, and make the picture of the README anew
- [x] RichChooser takes `text` and `row` from the core, and `line` is out of it
- [x] the name: `CanvasElements`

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
- [x] its icons `fileType`, `font` with `glyph`, and `fallback`, which `drawing/host/icons.js` does not know; the Spoon takes an `HSImage` too, but tints only its own symbols
- [x] `escape: false` in KeyPanel 0.3.0, since CommandLayer has that key as a hotkey while it is open
- [x] CommandLayer copies 0.3.0 and uses the option (its commit 04bb2c1)
- [ ] the width of the border as a value of the look; CommandLayer replaces the layer `panel` for it

### VoiceInput

#### First version of VoiceInput
done when: the owner has spoken to the demo and says what to change (owner)
- [x] listening, live text, other readings, languages, the build, a display to replace, finish and cancel
- [ ] try in the app, with the microphone: `demo()`, a held key, escape, a pause, a refused microphone, a reload while it listens
- [ ] how the display looks on the screen

### ScreenEffects

#### First version of ScreenEffects
done when: the owner has seen each effect on screen and says what to change (owner)
- [x] confetti, fireworks, snow, rain, thunder and emoji, taken from CommandLayer
- [x] snow, rain and thunder look right (owner)
- [ ] confetti with five shapes that sway and turn over, fireworks with a star, a palm and sparks that burst again: seen and right (owner)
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
- [x] nicer banners: a border, a fringe and tails on the cloth, signs as if made by hand, a string of flags (`bunting`), four sets of colours (`colors`)

#### Humans
done when: the owner has seen people, the banner with its band, and says what to change (owner)
- [x] women, men and children who walk, wave, or use a thing: a sign, a pole, a drum, a trombone, a trumpet
- [x] emoji as things to hold and to throw
- [x] a demonstration with slogans, police with shields, tomatoes that burst and stones that bounce off
- [x] things that are handed over, put down and picked up: `gift`, with a small set of things (`lib/kinds/props.js`)
- [x] people like paper cut-outs, with large round heads: `style: "paper"`
- [ ] signs, flags and the megaphone as things of their own, like a present, so that they can be dropped and passed on; instruments and shields stay with the one who uses them (log 2026-12-31) (owner: yes or no)

#### Effects together
done when: one call plays several effects, each at its time (owner)
- [x] a list in place of a name, with the time at which each one starts; thunder still never overlaps with itself
- [x] a start that waits: until the effect before is in the middle, or is over

#### Actors from free sets of pictures
done when: the owner has seen the cat and the dog and says whether more of that kind should come (owner)
- [x] a sprite made of pictures, and a dog that chases a cat (Cat & Dog by pzUH, CC0)

#### A zoo
done when: the owner has seen the first animals and says which come next (owner)
- [x] our own animals, each only data, that move in clearly different ways: first an elephant, a rabbit, a penguin and a fish
- [x] own moving versions of typical emoji: a rocket that takes off, people who run, and people who dance in a row; all others stay pictures of the sign
- [x] what an actor does and how it looks stay apart, as with humans (`drawn`, `paper`), so that a new movement works for each look; the same for birds

#### A disco that dances to the beat
done when: the owner has seen dancers and lights in the beat of a song and says what to change (owner)
- [x] dance moves as a general set of movements, like walking: any person can do any of them, and a dance is a list of moves
- [x] more moves: step, sway, pump and twist
- [x] `bpm`: a move takes a number of beats, so that all fits a song
- [x] a disco: a ball with coloured lights, a DJ, a crowd, and a star in a white suit
- [x] tap the beat on a key: `tap()`
- [ ] the beat from what is playing. Known so far: `hs` 2.0.1 gives no sound of the output, and the script interface of Spotify gives the name and the position of a song, but no tempo. Its web service seems to give the tempo no longer to new apps (read on its forum, not tried). Ways that are left: ask another service for the tempo of a song, or a small helper that listens to the output

#### CommandLayer plays its effects with ScreenEffects
done when: the owner says yes or no to this proposal (owner)
- [ ] CommandLayer ships a copy of `ScreenEffects.spoon2` and records its commit, as planned for RichChooser
- [ ] `host.effects.play(name, text)` stays, and calls `play(name, { text })` of the copy, so no plugin and no user setting changes
- [ ] its own drawing code in `host/services/effects.js` and the tests of it go

### WiiM

#### WiiM on a real speaker
done when: each line was tried on a speaker, with the owner's yes, since a command can change what plays (owner)
- [x] the state is right for the optical input; volume steps, mute and unmute arrive
- [ ] it is found with Bonjour from Hammerspoon, and the state is right for HDMI, and for Wi-Fi while music plays
- [x] a change to each input the speaker has
- [ ] play, next, previous, a preset and each way to repeat, while music plays; another output
- [ ] a volume key that repeats feels as quick as today: the first step reads five answers, not one (about 170 ms instead of 80 ms, measured outside Hammerspoon)
- [x] what a speaker answers to a command it does not know: `unknown command`
- [x] what a speaker answers to `restart()`: a WiiM Pro Plus refuses it with `unknown command`
- [ ] how long a speaker that is off takes to be told so

#### Both callers use WiiM
done when: the speaker code exists once (proposal, not decided)
- [x] the Spoon brings the plugin for Command Layer in `commandLayer`, with the same command ids and settings
- [x] Command Layer drops its own plugin `wiim` and `host/services/network.js` (its commit 739d1ee)
- [ ] the private media control keeps its keys, their target and the volume on screen, drawn from `onState`. Its search, requests, parsing and adding up of steps go
- Q: Do the plugin's commands take the Spoon's words for repeat and output?
  - why: a key of a person's own may hold the speaker's number today, such as `-1` for Repeat All
  - options: words, and the old numbers are translated in the plugin | words only | numbers, translated to words in the plugin
  - proposed: words, and the old numbers are translated in the plugin

### MediaStack

#### First version of MediaStack
done when: each service was tried on the owner's own server, with the owner's yes, and Command Layer has dropped its four plugins (owner)
- [x] the core, the four plugins and their tests with made-up answers
- [ ] the dialog for a key opens in front in Hammerspoon, hides the key and saves it
- [ ] Plex: a title, its next episode, what is playing
- [ ] qBittorrent: the list, and one pause and one resume
- [ ] Radarr and Sonarr: the search, the downloads, what comes, what is missing, the version
- [x] Command Layer takes a list in `commandLayer` (its 0.117.0)
- [x] Command Layer drops its plugins plex, qbittorrent, radarr and sonarr (its 0.118.0)

#### MediaStack changes something
done when: each of these asks first and works on a real server
- [x] add a title to Radarr and Sonarr, with made-up servers (0.2.0)
- [ ] add one film and one series on the owner's servers, with the owner's yes
- [ ] search now for a missing film, episode or season
- [ ] remove a download from the queue, with or without blocking the release
- [ ] add a magnet link to qBittorrent

### ScreenText

#### First version of ScreenText
done when: the owner has copied text from the screen and says what to change (owner)
- [x] read an area, the screen or a file; copy an area; QR codes and barcodes
- [ ] in the app: draw an area, a window with Space, Escape, the hotkey pressed twice
- [ ] in the app: the message without the permission, and a reload while an area is drawn leaves no picture
- [ ] in the app: `readScreen()`, also on a second screen to the left of the first or above it
- Q: Does ScreenText stay beside `hugoh/TextCapture.spoon2`?
  - why: that Spoon, published on 2026-12-30, also copies the text of an area; it does not give the text back, and reads no whole screen, no file and no codes
  - options: keep ScreenText | use TextCapture and drop ScreenText | propose the missing parts there
  - proposed: keep ScreenText

### Timers

#### First version of Timers
done when: the owner has used it for a day and says what to change (owner)
- [x] timers, Pomodoro, menu bar, actions, the list in Command Layer, tests with a made-up clock
- [ ] the notification and the sound at the end, also during a Focus
- [ ] the menu bar item: its icon, its width while it counts, its menu, and its place after a reload
- [ ] the dialog of Start Timer… opens in front and takes the keyboard
- [ ] a timer that runs while the Mac sleeps, and one over a reload
- [ ] the prefix `timer ` in Command Layer
- Q: Does `1:30` mean a minute and a half?
  - why: the time left is shown in the same way, but some people mean an hour and a half
  - options: 1 min 30 s | 1 h 30 min
  - proposed: 1 min 30 s, as it is now
- Q: Does the work after a break wait until you resume it?
  - why: otherwise it runs, and sounds, while nobody is there
  - options: it waits | it begins by itself | a setting
  - proposed: it waits, as it is now

### KeyboardLock

#### First version of KeyboardLock
done when: the owner has cleaned a keyboard with it and says what to change (owner)
- [x] the lock, its message, each way to unlock, and tests with a made-up clock and event tap
- [ ] try in the app, in this order: a click on the message, 5 seconds, a reload, the shortcut held down, a password field, sleep
- [ ] which keys get through: media, brightness, Mission Control, Spotlight, dictation, Caps Lock, the globe key
- [ ] how the message looks on the screen

### AutoQuit

#### First version of AutoQuit
done when: the owner has used it for a day and says what to change (owner)
- [x] named apps with their minutes, the safety rules, a pause, a message, and actions for a launcher
- [ ] an app that is not used is quit, with `apps: { "com.apple.Dictionary": 1 }`
- [ ] an app with unsaved work shows its question once, stays open, and is not asked again until it was used
- [ ] the minutes stand still while the Mac sleeps
- [ ] a player that keeps the Mac awake is left alone
- [ ] `toggle`, `pauseHour` and `showMessage` in Command Layer
