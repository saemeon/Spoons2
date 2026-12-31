# Log

## [2026-12-31] decision | A collection beside CommandLayer
RichChooser is a part, CommandLayer a product. So this repository is a collection, as cmsj/Spoons2 is, and CommandLayer keeps its name, website and install address. CommandLayer will ship a copy of RichChooser and record its commit.

## [2026-12-31] decision | The Hammerspoon Chooser as the text field, a canvas for the rest
A field of our own would lose input methods, the caret and the keyboard without activating Hammerspoon. A web page opens in about twice the time (CommandLayer's log, 2026-12-29). Revisit if `hs.canvas` gets a text field.

## [2026-12-31] done | RichChooser 0.1.0
Tried on the MacBook's screen in Hammerspoon 2.0.1 with posted keys and clicks: typing, tab for the completion, arrows, page down (nine rows), the wheel, a click on a row, return, escape. The app in front stayed in front. `demo()` returned after 34 to 66 ms, four openings; when the screen has drawn is not measured.
Found on the way: single matched letters were not drawn, and the page keys moved by one row. Both have a test.
One of the clicks closed the chooser instead of picking. It did not happen again in two more tries; the cause is not known.

## [2026-12-31] done | Effects 0.1.0
All six effects of CommandLayer (`host/services/effects.js` at 8db1ff6) are generic, so all moved into `Effects.spoon2`. Its commands, their titles and the question for the emoji stay there. One script compared elements and changes with the original: the same for confetti, thunder and fireworks with three seeds each, and for snow, rain and emoji with four constant numbers (they draw their random numbers in another order now).
New: the timers are stopped with the canvas, `stop()`, a screen of choice, a setting for the emoji and hotkey actions. At this point only tested against a fake `hs`.

## [2026-12-31] decision | Thunder does not overlap with itself
Its strikes are more than a second apart, as fast flashing can harm. Two storms at once would flash faster, so a second `play("thunder")` is ignored while one plays. The other effects can overlap.

## [2026-12-31] finding | Effects on the MacBook's screen: emoji stalls
Hammerspoon 2.0.1, each effect played through `play(name, { screen })` while the keyboard was on the other screen. A timer of 20 ms showed how long Hammerspoon was held up; that is not the frame rate. Longest delay, and delays over 50 ms: confetti 37 ms, 0; snow 37 ms, 0; rain 39 ms, 0; fireworks 70 ms, 1; thunder 51 ms, 1; emoji 120 and 132 ms, 44 and 43 in two runs of 4.7 s. The elements and changes are the same as in CommandLayer, so it should stall there too (not measured). That the moving texts are the cause is a guess.
macOS's list of windows had none of Hammerspoon's left after each effect, nor after `stop()` with four playing (longest delay then 204 ms).

## [2026-12-31] finding | A trial of moving creatures, and timers that hold Hammerspoon up
`trials/actors/`: birds and a horse as limbs whose outlines are blended by `hs.canvas.animate`, moved by a transformation of their own. Both fit one format. On the MacBook's screen: 20 birds 157 ms longest delay, three horses 31 ms, 40 birds 529 and 639 ms, each time one delay at the start.
The cause is one `hs.timer.doAfter` for each change, not the drawing: 1,250 and 2,500 empty timers alone gave 418 and 1,784 ms. 40 birds with a single timer that always waits for the next change: 75 ms. The player of Effects still makes one timer for each change.

## [2026-12-31] done | Effects 0.2.0: birds, horses, a beaver
The trial became the core (`trials/actors/` is gone, its last state is in c2cb4c2). The player asks an act what changes now and when to ask again, so there is one timer for each effect. An act is a timeline that is known from the start (confetti, thunder) or a world of animals that goes on 15 times a second.
Longest delay on the MacBook's screen: birds (25 to 40) 32 ms, horses 30 ms, beaver 27 ms, fireworks 29 ms (70 before). None over 50 ms, no window left.
Hammerspoon keeps loaded files by their path: to try a change, load a copy from a new folder.

## [2026-12-31] decision | Animals decide at each tick, nothing is worked out before
Birds that react to each other need the state of the others, and the mouse can come in the same way later. The owner's wishes: views as a function or a list of drawings, a flock with some intelligence, behaviours that change. The flock is Reynolds' boids: distance, direction, company, and a place to go.

## [2026-12-31] decision | Effects is called ScreenEffects
Owner's choice: "Effects" could also mean sounds or windows. Entries above use the old name.
