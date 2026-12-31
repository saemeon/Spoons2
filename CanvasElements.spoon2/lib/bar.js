// A bar that shows a share, such as a volume or how much of a task is done. No Spoon here uses it,
// so it is not in the shared core. Pure.

"use strict"

/**
 * @param {number} value From 0 to 1
 * @param {{ w: number, h: number }} size
 * @param {{ fill: any, track: any, radius?: number }} style
 * @returns {import("./drawing/objects.js").Thing}
 */
function bar(value, { w, h }, { fill, track, radius = h / 2 }) {
    const round = Math.min(radius, h / 2, w / 2)
    // A shorter one could not have its round ends, and would show beside those of the track.
    const long = value > 0 ? Math.max(value * w, 2 * round) : 0
    const part = (width, color) => ({ box: { x: 0, y: 0, w: width, h }, radius: round, fill: color })
    return { w, h, layers: [part(w, track), ...long ? [part(long, fill)] : []] }
}

module.exports = { bar }
