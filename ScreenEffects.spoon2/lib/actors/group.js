// A group that crosses the screen: some actors, one behind the other. It is only a list of actors, and
// each one goes its own way. What they do together, such as a flock, is a part of its own.

"use strict"

const { many, pick } = require("../shapes.js")
const { worldOn } = require("../scene.js")
const { crossing } = require("./crossing.js")

/** @typedef {import("../shapes.js").Range} Range */
/** @typedef {import("./actor.js").Kind} Kind */

/**
 * One sort of actors in a group.
 *
 * `kinds` are taken in turn, or it is a function that makes a new one for each. `count` is how many come:
 * a number, or the least and the most.
 * `first` is how far from the edge the first one starts, 170 if it is not given, and `gap` how far each is
 * behind the one before. They go `above` the lower edge, or at a `height`, which is a share of the screen.
 * @typedef {{ kinds: Kind[] | (() => Kind), count?: Range, first?: Range, gap?: Range, above?: number, height?: Range }} Row
 */

/**
 * Lets all rows come from the same side. The row that is listed first is drawn first, behind the others.
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {Row[]} rows
 */
function group(size, random, rows) {
    const { w, h } = worldOn(size)
    const facing = random() < 0.5 ? 1 : -1
    return rows.flatMap(({ kinds, count = 1, first = 170, gap = 0, above = 0, height }) => {
        let behind = pick(random, first)
        const [least, most] = Array.isArray(count) ? count : [count, count]
        return many(least + Math.floor(random() * (most - least + 1)), (index) => {
            const kind = typeof kinds === "function" ? kinds() : kinds[index % kinds.length]
            if (index) behind += pick(random, gap)
            return crossing(kind, { x: facing > 0 ? -behind : w + behind, y: height ? h * pick(random, height) : h - above, facing }, random)
        })
    })
}

module.exports = { group }
