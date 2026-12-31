# Trial: actors

A trial for moving creatures in Effects, not part of any Spoon. `bird.js` and `horse.js` are creatures as data and drawing, `actors.js` turns them into the parts that Effects plays.

- A creature has **limbs**. `draw(phase)` gives the outline of each limb at a point of its gait, from 0 to 1. A limb has the same number of points at each phase, so that Hammerspoon can blend from one to the next.
- A creature is drawn around 0, 0, looks to the right, and is moved by a transformation. So its gait and its way do not know of each other.
- A number given as `[low, high]` is drawn once for each animal.

`node trials/actors/sheet.js > sheet.svg` draws the views of each creature. `show.js` plays them in Hammerspoon.
