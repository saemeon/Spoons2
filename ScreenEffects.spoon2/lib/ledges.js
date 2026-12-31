// The upper edges of windows, as places to stand on.

"use strict"

/** @typedef {{ x: number, y: number, w: number, h: number }} Frame */
/** A part of an upper edge that can be seen. @typedef {{ left: number, right: number, y: number }} Ledge */

/**
 * All parts of upper edges that no window in front covers and that are on the screen, the highest first.
 * @param {Frame[]} windows From the front to the back, from the upper left corner of the screen
 * @param {{ w: number, h: number }} size
 * @param {{ wide: number, above: number, below: number }} least How wide a part is, and how far from the upper and the lower edge of the screen
 * @returns {Ledge[]}
 */
function ledges(windows, { w, h }, { wide, above, below }) {
    return windows.flatMap(({ x, y, w: width }, index) => {
        if (y < above || y > h - below) return []
        const covering = windows.slice(0, index).filter((one) => one.y <= y && one.y + one.h > y)
        const free = covering.reduce((parts, one) => parts.flatMap(([from, to]) => [[from, Math.min(to, one.x)], [Math.max(from, one.x + one.w), to]].filter(([left, right]) => right > left)), [[Math.max(0, x), Math.min(w, x + width)]])
        return free.filter(([left, right]) => right - left >= wide).map(([left, right]) => ({ left, right, y }))
    }).sort((one, other) => one.y - other.y)
}

module.exports = { ledges }
