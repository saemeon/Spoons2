# Log

## [2026-12-31] decision | A collection beside CommandLayer
RichChooser is a part, CommandLayer a product. So this repository is a collection, as cmsj/Spoons2 is, and CommandLayer keeps its name, website and install address. CommandLayer will ship a copy of RichChooser and record its commit.

## [2026-12-31] decision | The Hammerspoon Chooser as the text field, a canvas for the rest
A field of our own would lose input methods, the caret and the keyboard without activating Hammerspoon. A web page opens in about twice the time (CommandLayer's log, 2026-12-29). Revisit if `hs.canvas` gets a text field.

## [2026-12-31] done | RichChooser 0.1.0
Tried on the MacBook's screen in Hammerspoon 2.0.1 with posted keys and clicks: typing, tab for the completion, arrows, page down (nine rows), the wheel, a click on a row, return, escape. The app in front stayed in front. `demo()` returned after 34 to 66 ms, four openings; when the screen has drawn is not measured.
Found on the way: single matched letters were not drawn, and the page keys moved by one row. Both have a test.
One of the clicks closed the chooser instead of picking. It did not happen again in two more tries; the cause is not known.
