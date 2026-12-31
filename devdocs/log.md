# Log

## [2026-12-31] decision | A collection beside CommandLayer
RichChooser is a part, CommandLayer a product. So this repository is a collection, as cmsj/Spoons2 is, and CommandLayer keeps its name, website and install address. CommandLayer will ship a copy of RichChooser and record its commit.

## [2026-12-31] decision | The Hammerspoon Chooser as the text field, a canvas for the rest
A field of our own would lose input methods, the caret and the keyboard without activating Hammerspoon. A web page opens in about twice the time (CommandLayer's log, 2026-12-29). Revisit if `hs.canvas` gets a text field.

## [2026-12-31] done | RichChooser 0.1.0
Tried on the MacBook's screen in Hammerspoon 2.0.1 with posted keys and clicks: typing, tab for the completion, arrows, page down (nine rows), the wheel, a click on a row, return, escape. The app in front stayed in front. `demo()` returned after 34 to 66 ms, four openings; when the screen has drawn is not measured.
Found on the way: single matched letters were not drawn, and the page keys moved by one row. Both have a test.
One of the clicks closed the chooser instead of picking. It did not happen again in two more tries; the cause is not known.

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
- A command it does not know is answered with `unknown command`. See the next entry.

## [2026-12-31] done | WiiM 0.1.1: a refused command resolves with false
`restart()` on a WiiM Pro Plus (firmware 4.8) is answered with `unknown command`, and the speaker does not restart: it answered for 150 seconds without a gap. WiiM's document names `reboot` (2.5.1) with the answer `{"status":"OK"}`, so the command is kept.
0.1.0 resolved with true, since the speaker answered. Now `unknown command` and `{"status":"Failed"}` resolve with false, and the state is read again. Seen on the speaker too: `restart()` gives false, a mute command true.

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
