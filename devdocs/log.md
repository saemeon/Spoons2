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

## [2026-12-31] finding | How NPC engines are built, and whether one can be used
Owner: do not reinvent the wheel; take over names and structure. Read through a reading agent, so not checked word by word.
- Yuka (https://github.com/Mugen87/yuka, 0.7.8, MIT, no dependencies) is a JavaScript library for game AI without drawing: `EntityManager`, `Vehicle` with a `SteeringManager`, `StateMachine` with `State` (`enter`, `execute`, `exit`), messages between entities. Last commit January 2023, not archived. Its `Time` works without a browser; the built file was not tried in Hammerspoon.
- Against us: it calculates in three dimensions, and it moves one entity after the other, so a bird sees some neighbours before and some after their move. Ours lets all decide first.
- Reynolds (https://www.red3d.com/cwr/steer/gdc99/) splits a character into action selection, steering and locomotion: our behaviours, the forces of the flock, and views with movement. The rules of a flock are separation, alignment and cohesion.
- Phaser (https://phaser.io/oss/docs/phaser/concepts/scenes): `Scene`, `Sprite`, animations with `key`, `frames`, `duration`, `repeat`, and a `Timeline` whose entries have `at` and `run`. A `Group` there is only a list. The whole engine draws in a browser, so it cannot be used here.
- Nystrom (https://gameprogrammingpatterns.com): a fixed time step with a limit for catching up; what a kind shares is kept apart from the single one (Type Object); a finite state machine is enough until behaviour gets complex. We use a variable step now.

## [2026-12-31] finding | Yuka runs in Hammerspoon, and gives us little that we lack
Yuka 0.7.8 (`build/yuka.min.js`, 123 KB, 33 KB compressed) loads in Hammerspoon 2.0.1 in 8 ms (`build` file as it is). The same kind of flock with 35 birds on the MacBook's screen: 0.29 ms for a tick with Yuka, 0.27 ms with ours, longest delay 34 and 38 ms, none over 50 ms. Outside Hammerspoon, with 150 birds: 0.29 and 0.47 ms. The weights were set by eye once, so the looks do not compare.
Our whole `lib/world/` has 376 lines (15 KB). The trial with Yuka needed 64 lines that connect it, most of them for its third dimension and its own list of entities. What it has and we do not: more steering behaviours (seek, flee, arrive, offset pursuit, wander, follow a path) and messages between entities.
Owner: 1 MB (the whole package) would be too much, and no third dimension is needed, but we can learn from it.

## [2026-12-31] decision | Our own engine in two dimensions, after Yuka's model; we may switch later
Owner: rebuild the core in 2D, and structure it so that a switch to Yuka is almost a drop-in replacement. `lib/engine/` has Yuka's names, methods and formulas, and the rest of the Spoon uses only its `index.js`; a test checks that. `lib/engine/README.md` has the code for the switch.
Tried in a copy with the real Yuka 0.7.8 in its place: all 108 tests of ScreenEffects that apply passed, and the flock was as tight (mean distance to the nearest bird 44, ours 45).
A reason to switch would be a need for path finding, perception or goals. A new steering behaviour alone is about 20 lines. In Yuka's `dispatchDelayedMessages`, a due message can take another one out of the list in its place (read in the code); ours does not have that.

## [2026-12-31] done | ScreenEffects 0.3.0: the banner and scenes
`play("banner", { text, type })` with `signs`, `cloth` and `plane`, and `play([{ name, at }, …])` for several effects on one canvas. All actors of a scene are in one world. 48 faults put into the code on purpose were all found by the tests.
Longest delay on the MacBook's screen: birds 55 ms (2 over 50 ms), 13 people with signs 52 ms (4 over 50 ms), plane, cloth and confetti in one scene 32 ms (none). One run each.

## [2026-12-31] finding | Free sets of animated actors
Found by a reading agent. Pages of OpenGameArt and Kenney refused it, so what is said about them comes from search results. No file was opened.
- No JavaScript library was found that brings many actors with a clear licence.
- The LPC family is the only one with people, horses, birds, cats and dogs in one style: pixel art, people of 64 × 64 with 8 frames for a walk (https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator). The licence differs by file, and most need credits.
- GameArt2D (https://www.gameart2d.com/freebies.html): 14 free packs, CC0, smooth pictures; game characters, no horse and no bird.
- Quaternius (https://quaternius.com): 12 animals and 52 people, CC0, but in 3D, so they would have to be rendered from the side first.
- vscode-pets: the MIT licence does not cover its pictures; the dogs are CC BY-ND.

## [2026-12-31] done | ScreenEffects 0.4.0: humans, and things that they use
Owner: women and children too, musicians in front of the banner, and general humans for whom carrying something is only one thing they do; instruments and signs are things that a human uses. So `kinds/human/` has bodies and gestures, and `kinds/things.js` has the things: each knows how it looks and how it is held. New: the effect `people`, and `band` for the banner (on, unless it is `false`).
Longest delay on the MacBook's screen, one run each: birds 36 ms, 16 people with signs and band 50 ms, people 38 ms, none over 50 ms. The engine tests and all others of ScreenEffects also pass with Yuka in place of our engine.

## [2026-12-31] finding | Pictures move without stalls, texts do not
70 emoji on the MacBook's screen, one run each of 4.8 s: as texts 149 ms longest delay and 56 over 50 ms, moved by a matrix in place of a frame 157 ms and 51, as pictures 25 ms and none. So the guess of the log's first entry on this was right, and the player now draws each emoji once and moves its picture.
Pictures from files that change their frame ten times in 0.8 s: 27 ms, none over 50 ms.

## [2026-12-31] done | ScreenEffects 0.5.0: messages, meetings, a protest, a chase
- Actors `tell` others something and say what they do `on` a message, as data. The beaver startles the birds, and the first of the protesters makes all march on.
- A `Meeting` is a rule: when one thing comes within a distance of another, both get a message (owner's idea; Yuka calls it a trigger). It makes tomatoes burst and stones bounce, and the cat run faster.
- `when: "middle"` or `"end"` lets an effect wait for the one before. Birds avoid the mouse.
- Cat & Dog by pzUH was downloaded from OpenGameArt (`CatnDog.zip`, 9.7 MB, CC0, sha256 e60f863e…). The Spoon has 16 of its pictures, made smaller: 180 KB.
Checked in Hammerspoon 2.0.1: a click on a canvas under two effects arrives there; a reload of the config in the middle of a protest leaves no window; the canvas has exactly the frame of the screen it was given. 100 faults put in on purpose were all found by the tests. Longest delays, one run each: emoji 26 ms, chase 29 ms, birds with the beaver 34 ms, none over 50 ms; the protest with its bursts 51 ms, one over 50 ms (144 ms and 15 while the test suite ran beside it).
The owner saw the burst of a tomato come in from the top left: it had waited there, hidden, and was blended to the hit. What is hidden now waits where it will be shown; a test checks that for the whole protest.

## [2026-12-31] finding | Delayed messages of Yuka 0.7.8 get lost
Two messages with 0.1 and 1 second: "soon" came twice and "late" never. `dispatchDelayedMessages` takes the last one off its list, whichever is due. The protest needs such messages, so the switch in `lib/engine/README.md` now has an `EntityManager` that repairs it. With it, all 266 tests of ScreenEffects that apply pass with Yuka.
What our own use has shown of our engine: a delayed message can come when things have changed (a tomato was thrown at police who had just left), so the one who gets it has to check. And a state that lasts must say what a second message of the same kind does (the shields came down too early).

## [2026-12-31] decision | The engine stays as it is; new things are data on top of it
Owner: only what stays inside the scope of the engine, more data and not more logic. A new actor, thing, missile, slogan or meeting is an entry in `lib/kinds/` or an effect. What needs new logic is an idea in ROADMAP.md first.

## [2026-12-31] done | ScreenEffects 0.6.0: a present that changes hands, and people of paper
- `Prop` is a thing of its own with a holder. It hears "take" and "drop"; who gives, gets or finds is data in `gift`. The engine did not change. What a sprite calls `hand` is where the thing is.
- `lib/kinds/props.js` lists things that are larger or held elsewhere than in their middle. Any other emoji works as well.
- `style: "paper"` is a second set of bodies with their own outlines. The figures are our own: those of South Park are protected.
Checked: 365 tests of ScreenEffects pass with Yuka in place of our engine too, and the tests find 122 faults put in on purpose. Longest delays on the MacBook's screen, one run each: gift 26 ms, gift found by people of paper 27 ms, protest of people of paper 39 ms, none over 50 ms.

## [2026-12-31] finding | Two ways to hold something, and what one way would take
Owner: a person holds an object, uses it, and can pass it on, so a sign should be the same as a present. Read in the code, not tried: `Prop` is of its own, while the things in `lib/kinds/things.js` are limbs of the one who uses them. Three reasons for that:
- they lie between the body and the near arm, and the order of the elements on a canvas is fixed;
- the arms move with them, such as with the drum, the trombone and the trumpet at the mouth;
- a sign is at the same height and as large whoever holds it, so its points depend on the size of the holder.
One way for all would add logic for each of these. Signs, flags and the megaphone, which lie still in the hand, would be the smaller step.

## [2026-12-31] done | ScreenEffects 0.6.1: titles of the actions
CommandLayer lists the actions of a Spoon and dropped its own effects for ours (owner's decision, as the session of CommandLayer reported it). It shows `message`, and also reads `icon` and `keywords` of a binding. Hammerspoon 2.0.1 ignores those two (`hs.spoons.js`), but our rule `spoon/valid-hotkeys` refused them. The names of the 14 actions and `play(name, { text })` stay stable, as settings there use them.

## [2026-12-31] decision | An action may have an icon and keywords
Owner: the rule `spoon/valid-hotkeys` allows `icon` and `keywords` for each Spoon here, beside what Hammerspoon knows. Any other field is still an error. `Spoons2Template` does not have this, so an update of the tools from there must keep it (`BINDING_EXTRAS` in `tools/lib/extract.js`). ScreenEffects 0.6.2 has both for its 14 actions.
