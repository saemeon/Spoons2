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
