# Gotchas

- `hs.chooser` with `visibleRows = 0` and rows is a bare field: arrows, return and escape work, and `onSelectionChange` tells the row. With no rows, the arrows report nothing.
- A clear chooser still draws a faint line below its field, wider than our panel by the magnifying glass, and the shadow of its letters.
- `hs.hotkey.bind` on `pagedown` was registered but never called; `hs.eventtap.bindHotkey` works and needs Accessibility.
- `hs.canvas` reports no wheel. The wheel is watched with an event tap while the chooser is open.
- `hs.canvas` draws a text at the top of its frame, so the frame is as high as the line (1.2 times the size).
- The canvas has the largest size the panel can get; only what is drawn on it changes. So nothing is resized while typing.
- A click on a canvas with `clickActivating(false)` leaves the keyboard with the field.
- `imageFromCanvas` draws a grey veil when an app icon is in it. The screen does not.
- curl's `--max-time` counts for each address of a call, not for the call. Its exit code is that of the last address.
- `service.resolve()` of `hs.bonjour` can report "resolved" more than once. "stopped" or "error" is the end.
