# Roadmap
Small, reusable Spoons for Hammerspoon 2.

## In progress
- [ ] [First version of RichChooser](#first-version-of-richchooser) (owner)
- [ ] [First version of CanvasElements](#first-version-of-canvaselements) (owner)
- [ ] [First version of VoiceInput](#first-version-of-voiceinput) (owner)
- [ ] [First version of ScreenEffects](#first-version-of-screeneffects) (owner)

## Todo
- [ ] [CommandLayer draws with RichChooser](#commandlayer-draws-with-richchooser)
- [ ] [Publish the collection](#publish-the-collection) (owner)
- [ ] [WiiM on a real speaker](#wiim-on-a-real-speaker) (owner)
- [ ] [Both callers use WiiM](#both-callers-use-wiim)
- [ ] [First version of MediaStack](#first-version-of-mediastack) (owner)
- [ ] [MediaStack changes something](#mediastack-changes-something)
- [ ] [First version of Timers](#first-version-of-timers) (owner)
- [ ] [First version of KeyboardLock](#first-version-of-keyboardlock) (owner)
- [ ] [First version of AutoQuit](#first-version-of-autoquit) (owner)
- [ ] [Dictation with VoiceInput](#dictation-with-voiceinput) (owner)

## Review
- [ ] [CommandLayer draws with KeyPanel](#commandlayer-draws-with-keypanel)
## Ideas
- **Spoons that could come next.** The owner picks. Plugins of the launcher are planned in the [roadmap of Command Layer](https://github.com/saemeon/CommandLayer.spoon2/blob/main/ROADMAP.md).
  - Medium: a colour picker, which copies the colour under the pointer in the form you use.
  - Decided against: a hyper key. Keep Awake as a Spoon of its own: not now.
- A detail pane.
- Voice as a second source of the text, with the unfinished part in grey.
- Glass behind the panel: `hs.canvas` has none.
- MediaStack: Prowlarr, Bazarr and Overseerr. A notice when a film or episode is ready; slower downloads while someone watches Plex; a warning when a service reports a problem.
- VoiceInput: another recogniser, Parakeet or Whisper, if real German is understood badly; first compare them on the same recordings. Spoken corrections ("to Tuesday, no, to Wednesday"), which Apple's model often leaves as they are.
- KeyPanel, from hs_menu-gt: `rows` as a function that is asked at each opening; a second action for a held key; capital letters, `space` and signs as keys.

## Topics

### Collection

#### Publish the collection
done when: the first push is out, both Spoons install from GitHub, and awesome-hs2 lists them or the owner drops that (owner)
- [x] the public repository, its topic `hammerspoon2-spoon`, and GitHub Pages for the documentation
- [x] the first push; the checks on GitHub pass and the documentation is online
- [ ] install both with `hs.spoons.use()` and `source: "saemeon/Spoons2"`
- [x] pictures of KeyPanel in the README, drawn in the app with `tests/screen/keypanel-pictures.js`
- [ ] awesome-hs2 finds the repository by its topic, as it did with Command Layer; its next search is on 2027-01-01 (owner: wait to be found)

### RichChooser

#### First version of RichChooser
done when: the owner has used the demo in both looks and says what to change (owner)
- [x] field, list, sections, separators, matched letters, keys, footer, completion, mouse, wheel
- [x] looks `standard` and `compact`, light and dark
- [x] unfinished letters, as with an input method or an accent: the placeholder and the completion go, and our keys are given back
- [ ] the same with a real input method (Japanese, Chinese), which has to be added in the system settings
- [ ] VoiceOver: it finds neither the rows nor a name of the field; see the log of 2026-12-31. Not tried with VoiceOver itself
- [x] symbols in the colour of the text, also when the look is light and macOS is dark
- [x] step 3 of the review of the core: `drawing/layers.js`, and the tint of symbols in the core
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
- [x] a layout and a theme in place of a look: each goes with each
- [ ] the picture of `large` in the README, taken again in Graphite (it takes the keyboard for some seconds)
- [x] the same in KeyPanel: a layout and a theme, with the same themes from the shared core
- [x] take the picture of `standard` for the README again, in the new colours
- [x] a grid of tiles: the layout `grid` with `columns`, in 0.24.0
- [x] see the grid in the app with many icons: the sizes, the check mark on and off the highlight
- [x] sharp icons of apps in the grid, also at 120 points, in 0.24.1
- [ ] the keys in the grid in the app: the four arrow keys held down, and ⌘K over it
- [ ] the same opened with a text, `demo({ layout: "grid" }).setText("s")`: the next letter is added, and the highlight stays on the first tile
- [ ] the time limit of `npm run test:screen`: a full run took 61 seconds and `LONGEST` in `tests/screen/run.js` is 60, so it said "No result"; also correct "about 35 seconds" in `CLAUDE.md`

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

#### CommandLayer draws with KeyPanel
done when: its presenters `keyPanel` and `keyGuide` use the Spoon, and `host/keypanel.js` is only an adapter
- [x] colours of `quickOpen.style` as a look
- [x] its icons `fileType`, `font` with `glyph`, and `fallback`, which `drawing/host/icons.js` does not know; the Spoon takes an `HSImage` too, but tints only its own symbols
- [x] `escape: false` in KeyPanel 0.3.0, since CommandLayer has that key as a hotkey while it is open
- [x] CommandLayer copies 0.3.0 and uses the option (its commit 04bb2c1)
- [x] the width of the border as a value of the look; CommandLayer no longer replaces the layer `panel` (its commit c68ebe3)

### VoiceInput

#### First version of VoiceInput
done when: the owner has spoken to the demo and says what to change (owner)
- [x] listening, live text, other readings, languages, the build, a display to replace, finish and cancel
- [ ] try in the app, with the microphone: `demo()`, a held key, escape, a pause, a refused microphone, a reload while it listens
- [x] the display has the panel and the themes of the other Spoons
- [ ] how the display looks on the screen

#### Dictation with VoiceInput
done when: the owner has dictated with own words, clean-up and muting, and says what to change (owner)
- [x] `words`, `replace`, `cleanUp` and `mute`, tried with sound files and computer voices
- [ ] try with a real voice, in English and German: do the names come right, does the clean-up keep the meaning
- [ ] the sound goes off and comes back, also with headphones
- [x] CommandLayer's Dictate passes the options on (its commit dd73d12). A history of dictations is an idea in its roadmap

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
- [ ] the question for the text, in the launcher with the presets and in the dialog, seen on screen (owner)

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
- [x] a giraffe, a lion, a kangaroo and a crocodile
- [ ] the new animals, and the finish of the two races with the winner and the cup: seen and right (owner)

#### Tricks with the screen
done when: the owner has seen each one and says what to change (owner)
- [x] glass that breaks, a spider with its web, insects, termites that eat holes, a mower, toasters, balloons, hearts, a spotlight, lasers, snow that piles up, beer that fills the screen, a cat that runs after the mouse, animals on the windows
- [x] effects at times of the day (`clock`) and from a link (`links`), both off at first
- [x] the documentation has a table of all effects with their options, and the README a picture
- [x] each of them seen and right (owner)
- [x] fruit that a quick move of the mouse cuts
- [x] a sign with the score of the fruit, and `surprise`, which plays any effect
- [ ] the fruit and its score: seen and right (owner)

#### A disco that dances to the beat
done when: the owner has seen dancers and lights in the beat of a song and says what to change (owner)
- [x] dance moves as a general set of movements, like walking: any person can do any of them, and a dance is a list of moves
- [x] more moves: step, sway, pump and twist
- [x] `bpm`: a move takes a number of beats, so that all fits a song
- [x] a disco: a ball with coloured lights, a DJ, a crowd, and a star in a white suit
- [x] tap the beat on a key: `tap()`
- [x] the beat from what is playing: `listen()`
- [x] hear a real song: 150 was right (in Hammerspoon, with the disco)
- [ ] see whether the dancers are on the beat, also with loudspeakers over Bluetooth or the network (owner)
- [x] a concert with a band on the same beat, which `listen("concert")` can start
- [ ] the concert with a real song, and `soundDelay` with a loudspeaker that plays late (owner)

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

### Timers

#### First version of Timers
done when: the owner has used it for a day and says what to change (owner)
- [x] timers, Pomodoro, menu bar, actions, the list in Command Layer, tests with a made-up clock
- [x] the owner tried it in the app: it works (2026-12-31)
- [ ] the notification and the sound at the end, also during a Focus
- [ ] the menu bar item: its icon, its width while it counts, its menu, and its place after a reload
- [ ] the dialog of Start Timer… opens in front and takes the keyboard
- [ ] a timer that runs while the Mac sleeps, and one over a reload
- [ ] the prefix `timer ` in Command Layer
- [x] `1:30` is a minute and a half, and the work after a break waits until you resume it (owner, 2026-12-31)

### KeyboardLock

#### First version of KeyboardLock
done when: the owner has cleaned a keyboard with it and says what to change (owner)
- [x] the lock, its message, each way to unlock, and tests with a made-up clock and event tap
- [x] the owner tried it in the app: it works (2026-12-31)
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
