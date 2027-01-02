# RichChooser: which part does what

`hs.chooser` with no visible rows is the text field. One canvas right below it draws everything else.

```
init.js  ->  lib/chooser.js  connects the parts, knows the order of things
               |-- options.js, rows.js, looks.js   check and complete what was given
               |-- model.js                        text, rows, highlight, scroll position
               |     `-- geometry.js               where everything goes
               |-- menu.js                         the menu of actions: a second model with a look of its own
               |-- layers/                         what is drawn there
               |-- drawing/                        the shared core, a copy: objects, elements, themes, reports, icons
               `-- host/                           one file for each piece of Hammerspoon
         |->  lib/picture.js  a picture, and lib/svg.js an SVG, of what lib/still.js works out with the same model and layers
         `->  lib/looks.js    puts a layout (layouts.js) and a theme (drawing/theming.js) together: the look
```

## What each part may know
| Part | Does | Must not |
| --- | --- | --- |
| `lib/still.js` | work out the elements of a panel that is not opened | touch `hs`, know a rule of its own: it uses the model and the layers of the chooser |
| `lib/picture.js`, with `lib/host/page.js` for the canvas | make an image of them | place anything |
| `lib/svg.js`, with `lib/widths.js` for the widths of letters | write them as an SVG, also in Node | touch `hs`, place anything but the caret |
| `lib/layouts.js` | sizes, and what the panel is made of | have a colour |
| `lib/options.js`, `rows.js`, `looks.js`, `rowcheck.js`, `shortcut.js` | check options and rows, put a layout and a theme together to a look, check what the layout says about rows, read the keys of a button | touch `hs` |
| `lib/model.js` | all rules about the highlight, scrolling and hovering | touch `hs`, draw |
| `lib/menu.js` | the menu of actions, and the button that opens it | touch `hs`, draw |
| `lib/geometry.js` | rectangles from a state and a look, and what is at a point | touch `hs`, draw |
| `lib/layers/` | canvas elements from a context | touch `hs`, change the state |
| `lib/drawing/` | the shared core, see `drawing.md` | be changed here |
| `lib/host/` | one piece of Hammerspoon in each file, with its oddities | require any other file |
| `lib/chooser.js` | connects the parts; the only file that knows all of them | hold rules of its own |

`tests/richchooser/host.test.js` checks two of these rules: the pure parts do not name `hs`, and the files in `host/` require nothing.

## When something is wrong, look there
| What you see | File |
| --- | --- |
| Return picks another row than the highlighted one | `host/field.js` (`selected`, `quietly`) |
| The typed text is too high, too low, or not in line with the completion | `host/field.js` (`GLASS`, `place`) |
| The caret is at the wrong place, or the next key replaces the text | `host/field.js` (`caretToEnd`) |
| The grey text stays under an unfinished letter, or an input method does not get a key | `host/field.js` (`lookForLetters`), `chooser.js` (`onCompose`) |
| A symbol has the wrong colour or cannot be seen | `layers/marks.js` (which colour), `drawing/host/icons.js` (`tint`) |
| The icon of an app is blurred | `imageOf` in `drawing/host/icons.js`, which needs the size it is drawn with |
| The list jumps, or the highlighted row is out of sight | `model.js`, `geometry.js` (`reveal`) |
| A rectangle has the wrong place or size | `geometry.js` (`measure`), then the look |
| A size or an order is wrong | `layouts.js` |
| A tile of a grid is at the wrong place | `geometry.js` (`stack` for its line and column, `across` for its width) |
| An arrow key goes to the wrong tile | `geometry.js` (`step`); which arrow keys are ours: `chooser.js` (`arrowsNow`) |
| A colour is wrong | `drawing/themes.js` |
| A layout gets the wrong theme, or a mistake in one is not named | `looks.js` |
| The highlighted row has the wrong text colours | `selectedText`, `selectedDim` and `selectedMatch` of the theme; `onHighlight()` in `layers/rows.js` |
| A theme for VS Code has a wrong colour | `colorsFrom()` in `drawing/vscode.js` |
| A row has the wrong parts | `row` in `layouts.js` |
| A key cap or a badge is drawn wrongly | `drawing/elements.js` (what it is made of), `drawing/objects.js` (how that is drawn), `layouts.js` (`keycap`, `badge`) |
| All rows of all layouts are drawn wrongly, or a slot of the header, the footer or the field | `layers/slots.js` (where a slot goes), `layers/marks.js` (what is in it) |
| A click on a button beside the field does nothing | `layers/field.js` (`OVERHANG`): the native field may lie over it |
| One thing is drawn wrongly | its layer: `panel.js`, `field.js`, `list.js` or `footer.js` in `layers/` |
| One thing is missing | the console: a layer or callback that failed is named there once |
| A click hits the wrong thing | `geometry.js` (`at`) |
| The wheel is too fast, too slow or dead | `host/wheel.js`, or the Accessibility permission |
| Page keys or Tab do nothing | `host/keys.js`, or the Accessibility permission for the page keys |
| The keys of a button do nothing | `shortcut.js` (which keys we may take), `host/keys.js` (`takeKey`: function keys go through the event tap), or the console: somebody else has them |
| The menu is at the wrong place | `geometry.js` (`placeMenu`) |
| The menu stays, goes, or runs the wrong action | `chooser.js` (Menu) |
| Old rows appear | `chooser.js` (`ask`) |
| Something stays on the screen, or a key stays taken | `chooser.js` (`release`) |

## Order of an opening
1. A chooser that is still open is dismissed.
2. The keys and the wheel are taken.
3. The rows are asked for, once, with the given text. If they come late, the panel is drawn without rows.
4. The field gets its place, the canvas is shown, then the field with the given text.
5. With a text, a right arrow is posted to Hammerspoon itself, since the native field selects that text.
6. While it is open, the field is looked at every 0.05 s for letters that are not finished.

## Tests
- `tests/richchooser/`: against `fake-hs.js`, which follows `HSChooser.swift` of Hammerspoon 2.0.1. When the app does something else than the stand-in, correct the stand-in first and see a test fail.
- `tests/screen/`: `npm run test:screen`, in the running app.
- `tests/price/`: `npm run price`, what each part of a panel costs, for about 45 seconds on the screen. It takes no keyboard. What is measured is in `variants.js`.
- `tests/trial/`: `node tests/trial/run.js` draws a sign of ScreenEffects as an object and measures how it moves, for about 40 seconds. It takes no keyboard. Part of the trial in `design-core.md`.

## The menu of actions
While it is open, the native field has the menu's rows in place of those of the list. So the arrow keys, Return, the page keys and a click work in it without code of their own. Only Escape is taken as a hotkey, since the native field would close. When the menu closes, the field gets the rows of the list back. The text is never changed.

## A grid
A grid is a list with `columns` in its layout, and has no drawing of its own: `stack` in `geometry.js` gives each row a line and a column, and the rest sees only frames. The native field knows nothing of it and moves by one row, so the four arrow keys are taken with the event tap while there is more than one tile. They are given back in the menu and while a letter is unfinished. The right arrow that `host/field.js` posts goes straight to our process, and so should pass by the tap (documentation of `post()`; not seen on screen).

## A chooser over another one
With the option `over`, a chooser puts the other one to rest (`rest` in `chooser.js`): that one gives back its keys and its native field, and keeps only its canvas. The look is that of the menu with `menu.over` put over it (`overOf` in `looks.js`), and the place that of the menu (`placeOver` in `geometry.js`). It is a whole chooser with a native field of its own; closing it takes the other one away.
