# Roadmap
Small, reusable Spoons for Hammerspoon 2.

## In progress
- [ ] [First version of RichChooser](#first-version-of-richchooser) (owner)
## Todo
- [ ] [CommandLayer draws with RichChooser](#commandlayer-draws-with-richchooser)
- [ ] [WiiM on a real speaker](#wiim-on-a-real-speaker) (owner)
- [ ] [Both callers use WiiM](#both-callers-use-wiim)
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
- [ ] Command Layer drops its own plugin `wiim` and `host/services/network.js`: nothing else uses that file. Until then its own one stays in use
- [ ] the private media control keeps its keys, their target and the volume on screen, drawn from `onState`. Its search, requests, parsing and adding up of steps go
- Q: Do the plugin's commands take the Spoon's words for repeat and output?
  - why: a key of a person's own may hold the speaker's number today, such as `-1` for Repeat All
  - options: words, and the old numbers are translated in the plugin | words only | numbers, translated to words in the plugin
  - proposed: words, and the old numbers are translated in the plugin
