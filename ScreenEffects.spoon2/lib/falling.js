// Things that come down from above the screen until all are below it: snow, rain, emoji.

"use strict"

const { many, between } = require("./shapes.js")

// No thing is higher than this.
const MARGIN = 120

/**
 * `screens` is over how many screen heights the things are spread at first, and `drift` how far
 * one goes sideways at most, as a share of the width. `make` gives for each thing its element,
 * and `place`, which gives the attributes that put it at a point.
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ count: number, seconds: number, screens: number, drift: number, make: (index: number) => { element: Record<string, any>, place: (point: import("./shapes.js").Point) => Record<string, any> } }} how
 * @returns {import("./timeline.js").Part[]}
 */
function falling({ w, h }, random, { count, seconds, screens, drift, make }) {
    const way = h * (1 + screens) + 2 * MARGIN
    return many(count, (index) => {
        const start = { x: between(random, 0, w * 1.1), y: -MARGIN - h * screens * random() }
        const end = { x: start.x + w * drift * between(random, -1, 1), y: start.y + way }
        const { element, place } = make(index)
        return {
            element: { ...element, ...place(start) },
            steps: [{ at: 0, seconds, curve: "linear", to: place(end) }],
        }
    })
}

module.exports = { falling, MARGIN }
