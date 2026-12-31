// Where the windows are.

"use strict"

/**
 * The frames of all windows that can be seen, from the front to the back.
 * @param {{ x: number, y: number }} corner The upper left corner of the screen
 * @returns {import("../ledges.js").Frame[]}
 */
function frames(corner) {
    return hs.window.orderedWindows().flatMap(({ isStandard, frame }) => isStandard && frame ? [{ x: frame.x - corner.x, y: frame.y - corner.y, w: frame.w, h: frame.h }] : [])
}

module.exports = { frames }
