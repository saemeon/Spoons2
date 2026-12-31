// The frames of an animation: how the limbs of a sprite lie at a phase of it, from 0 to 1.

"use strict"

/**
 * The points of each limb, by its name.
 * @typedef {Record<string, import("./outline.js").Corner[]>} Frame
 *
 * Frames are a function of the phase, or a list of drawn frames, spread evenly over the phases.
 * @typedef {((phase: number) => Frame) | Frame[]} Frames
 */

/**
 * The frame at a phase. Between two frames of a list, it is a blend of them, and after the last
 * comes the first again.
 * @param {Frames} frames
 * @param {number} phase
 * @returns {Frame}
 */
function frameAt(frames, phase) {
    if (typeof frames === "function") return frames(phase)
    if (frames.length === 1) return frames[0]
    const place = phase * frames.length
    const from = frames[Math.floor(place) % frames.length]
    const to = frames[(Math.floor(place) + 1) % frames.length]
    const share = place % 1
    return Object.fromEntries(Object.entries(from).map(([name, points]) => {
        // A limb that lies still stays the same list, so that nothing is drawn again for it.
        if (points === to[name]) return [name, points]
        return [name, points.map(([x, y], index) => [x + (to[name][index][0] - x) * share, y + (to[name][index][1] - y) * share])]
    }))
}

module.exports = { frameAt }
