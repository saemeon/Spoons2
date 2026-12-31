# KeyPanel: which part does what

One canvas draws everything, and hotkeys take the keys. The parts are split as in RichChooser (`design.md`); why it is a Spoon of its own is in `keypanel-scope.md`.

| Part | Does | Must not |
| --- | --- | --- |
| `lib/layouts.js` | sizes and places | have a colour |
| `lib/options.js`, `rows.js`, `looks.js` | check options and rows, put a layout and a theme together to a look | touch `hs` |
| `lib/keys.js` | which row gets which key | touch `hs` |
| `lib/model.js` | title, lines, rows, highlight | touch `hs`, draw |
| `lib/geometry.js` | rectangles from a state, a look and a screen, and what is at a point | touch `hs`, draw |
| `lib/layers/` | canvas elements from a context | touch `hs`, change the state |
| `lib/drawing/` | the shared core: objects, elements, themes, icons, reports | be changed here |
| `lib/host/` | one piece of Hammerspoon in each file | require any other file |
| `lib/panel.js` | connects the parts; the only file that knows all of them | hold rules of its own |

`lib/drawing/` is a copy of the shared core, see `drawing.md`.

## When something is wrong, look there
| What you see | File |
| --- | --- |
| A row has the wrong letter | `keys.js`; the console names a letter that is used twice |
| A tile, or a thing in a tile, is at the wrong place | `layouts.js` (`parts`), then `geometry.js` |
| A size is wrong | `layouts.js` |
| A colour is wrong | `drawing/themes.js`; `withTiles()` in `looks.js` for what only tiles have |
| One thing is drawn wrongly or missing | its layer in `layers/`; the console names one that failed |
| A box, a key or a text is wrong in all Spoons | `drawing/` in the repository |
| A symbol has the wrong colour | `imageOf` in `drawing/host/icons.js` |
| A key acts too early, too late or twice | `panel.js` (`onDown`, `onUp`, `onHeld`) |
| A chooser over the panel gets no letters | whoever opened it has to call `pause()` first |
| A symbol is blurred | `enlarge` in `drawing/host/icons.js` |
| A key does nothing | `host/keys.js`; somebody else may have it as a hotkey |
| A click beside the panel does not close it | `host/clicks.js`, or the Accessibility permission |
| Something stays on the screen, or a key stays taken | `panel.js` (`release`) |
