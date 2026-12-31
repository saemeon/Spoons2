# Gotchas

- `hs.chooser` with `visibleRows = 0` and rows is a bare field: arrows, return and escape work, and `onSelectionChange` tells the row. With no rows, the arrows report nothing.
- `hs.chooser` sends its highlight to the first row at every change: typing, `query`, `refreshChoices()`, `show()`. On typing it reports that before it reports the text, still with the old rows.
- `hs.chooser` is 1 point higher with rows than without, also when none is shown.
- `hs.chooser` selects the text it has when it opens, and also a text set into an empty field, however late. Only a key ends that, so `lib/host/field.js` posts a right arrow to Hammerspoon itself.
- A symbol image follows the appearance of macOS, and `hs.canvas` cannot colour it. With another `appearance` it is white on white or black on black.
- Opening times vary by a factor of two from one to the next: compare medians, and old and new code right after each other.
- `hs.chooser` tells nothing while an input method composes. So our placeholder and completion stay drawn under the unfinished text (read in the source, not seen).
- `hs.hotkey.bind` returns null when an enabled hotkey has the same key.
- The wheel event counts lines, not points. `scrollWheel()` is documented as positive = down, but negative scrolls down.
- `leftClick(x, y)` takes two numbers, not a point.
- `screencapture` starts late: leave about 0.5 seconds before the next change.
- A clear chooser still draws a faint line below its field, wider than our panel by the magnifying glass, and the shadow of its letters.
- `hs.hotkey.bind` on `pagedown` or `up` without modifiers was registered but never called; `hs.eventtap.bindHotkey` works and needs Accessibility.
- `hs.canvas` reports no wheel. The wheel is watched with an event tap while the chooser is open.
- `hs.canvas` draws a text at the top of its frame, so the frame is as high as the line (1.2 times the size).
- The canvas has the largest size the panel can get; only what is drawn on it changes. So nothing is resized while typing.
- A click on a canvas with `clickActivating(false)` leaves the keyboard with the field.
- `imageFromCanvas` draws a grey veil when an app icon is in it. The screen does not.
