# Requests to Hammerspoon 2, drafts

Not posted. All were checked against the source of 2.0.1 (093a2f57). A search of the issues and pull requests, not yet done for the third, for the shadow, clear windows and scroll distance found only #261, which made the shadow what it is now (2026-12-31).

## 1. hs.chooser: a switch for the window's shadow

**Title:** `hs.chooser: let the window shadow be turned off`

> `ChooserWindow` always sets `hasShadow = true` (#261). With a clear `backgroundColor`, for example to put the chooser over a panel drawn with `hs.canvas`, macOS draws that shadow around the letters of the query instead. On a light background the text looks bold, with a dark rim.
>
> Could `hs.chooser` get a property such as `hasShadow`, `true` by default, that is passed on to the window? I would be happy to open a pull request.

## 2. hs.eventtap: the exact distance of a scroll event

**Title:** `hs.eventtap: expose the pixel distance of scroll events`

> `scrollingDeltaY` reads `scrollWheelEventDeltaAxis1`, which counts whole lines. On a trackpad a slow movement can give 0 for many events (1134 of 1944 in one try of 24 seconds), so a script cannot scroll smoothly.
>
> Core Graphics also has `scrollWheelEventPointDeltaAxis1` and `scrollWheelEventIsContinuous`. Could the event get, for example, `scrollingPointDeltaX`, `scrollingPointDeltaY` and `isContinuous`? The present properties would stay as they are.

## 3. hs.canvas: keep the picture of a text that did not change

**Title:** `hs.canvas: text elements are rasterized again at every redraw`

> `CanvasElementDrawing.drawText` makes a new `NSImage` for each text element, and a change of one element redraws all of them. In a list of ten rows with about 40 texts, one redraw took about 28 ms of processor time here, of which about 0.4 ms went to each text; image elements were nearly free. (Measured with 2.0.1 on a busy Mac, so as an order of size.)
>
> As a workaround I draw each text once on a hidden canvas, take `imageFromCanvas()` and show that: the same panel then takes 5 ms.
>
> Could the picture of a text be kept while its string, attributes, size and scale stay the same?

"I would be happy to open a pull request" is a promise in the owner's name: leave it out if it is not meant.
