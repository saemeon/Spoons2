# ScreenEffects: which part does what

An effect is a function in `lib/effects/`. It gets the size of the screen, a `random` and the options, and gives a cast. It draws nothing itself.

| Part | Does | Must not |
| --- | --- | --- |
| `lib/effects/`, `lib/effects.js` | one file for each effect, and the list of their names | touch `hs` |
| `lib/scene.js` | plays casts: the ticks of the actors, the steps of the parts, `at` and `when`, and says when all is over | know an effect |
| `lib/actors/` | how someone goes on: across the screen, in a flock, along a timetable, in a meeting | know how one looks |
| `lib/kinds/` | how each one looks and moves, and what it does: data, and functions that give the points of a frame | touch `hs` |
| `lib/sprites/` | makes the elements and their changes from a kind | know an effect |
| `lib/engine/` | entities, steering, states, messages; see its `README.md` | know what is drawn |
| `lib/player.js` | the canvas, the one timer, the pictures | know what it plays |
| `lib/host/` | hears the music (`ear.js`), reads where the windows are (`windows.js`), asks for a text (`prompt.js`) | know an effect |
| `lib/commandlayer.js` | the question for the text of a banner in the launcher, with presets; the only part that knows the launcher | touch `hs` |
| `init.js` | connects them; the settings and actions; the clock and the links | hold rules of its own |

## A cast
`{ parts, actors, others, pointer }`, each of them optional.
- `parts` are elements with steps at fixed times, in points of the screen. They are cheap: use them for what nobody can disturb, such as snow, cracks or beer.
- `actors` live in ticks of 1/15 second, in a world that is 1800 wide on each screen. An actor leaves when `isGone()` says so, and the effect is over when all have left and all steps are done.
- `others` cannot be seen. They watch, and send messages: `Hunt` tells the cat where the mouse is.
- `pointer` is a `Vector` that the scene keeps on the mouse.
- To draw at the time at which somebody is there, take `timetable()` of `actors/along.js` for both: the threads of the spider and the holes of the termites are made so.

## A new effect
1. Write `lib/effects/name.js`, and a kind for each new figure. Look at the one that is most like it.
2. Add it to `lib/effects.js`, and in `init.js` to `bindings` and to the table. A test fails when one is missing.
3. It starts and ends out of sight, within 120 seconds. Add it to the list in `tests/screeneffects/tricks.test.js`, or in `scene.test.js` when it crosses the screen.
4. What covers much of the screen changes its light over 0.8 seconds or more.
5. Measure it on the screen until it is over, not only its start: no gap over 50 ms.
6. The README shows a selection of the effects. For a new one that looks good as a still, add `pictures/effects/name.jpg` in the Spoon, 420 by 263, and name it in `tools/readme.json`. Those that are there were saved in the app with `imageFromCanvas()` of the canvas in `player.js`, and laid over two drawn windows, so that nothing of the real screen is in them. The page of the Spoon on Command Layer's website shows some too, as the comment of `lib/commandlayer.js` says: the line `result` of its example is what comes after the launcher closed.

## When something is wrong, look there
| What you see | File |
| --- | --- |
| A limb is off, or feet float | the kind; `raised()` and `lowest()` in `sprites/outline.js` |
| Somebody jumps, or faces the wrong way | `sprites/sprite.js` |
| An effect never ends | `isGone()` of its actors, or a step far in the future |
| All stutters | many outlines that change their shape in each tick; moving one costs little |
| A text stalls it | a text that is not a `thing`: those are drawn once and moved as a picture |
| The dancers are off the beat | `beat.js`, `tempo.js`, and the setting `soundDelay` |
| An animal walks in the air | a window was moved after the start; if not, `ledges.js` |
| Nothing at the time of the clock | `start: true` is missing |
