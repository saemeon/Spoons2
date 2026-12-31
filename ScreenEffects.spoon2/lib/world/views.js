// The views of a creature: how its limbs lie at a phase of its movement, from 0 to 1.

"use strict"

/**
 * The points of each limb, by its name.
 * @typedef {Record<string, import("./outline.js").Corner[]>} View
 *
 * Views are a function of the phase, or a list of drawn views, spread evenly over the phases.
 * @typedef {((phase: number) => View) | View[]} Views
 */

/**
 * The view at a phase. Between two views of a list, it is a blend of them, and after the last
 * comes the first again.
 * @param {Views} views
 * @param {number} phase
 * @returns {View}
 */
function at(views, phase) {
    if (typeof views === "function") return views(phase)
    if (views.length === 1) return views[0]
    const place = phase * views.length
    const from = views[Math.floor(place) % views.length]
    const to = views[(Math.floor(place) + 1) % views.length]
    const share = place % 1
    return Object.fromEntries(Object.entries(from).map(([name, points]) => {
        // A limb that lies still stays the same list, so that nothing is drawn again for it.
        if (points === to[name]) return [name, points]
        return [name, points.map(([x, y], index) => [x + (to[name][index][0] - x) * share, y + (to[name][index][1] - y) * share])]
    }))
}

module.exports = { at }
