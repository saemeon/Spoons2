// Picks an effect by chance.

"use strict"

const { choose } = require("./shapes.js")

/**
 * What picks one of some names each time, but never the same one twice in a row.
 * @param {string[]} names At least two
 * @param {() => number} random
 * @returns {() => string}
 */
function surprises(names, random) {
    let last = ""
    return () => last = choose(random, names.filter((name) => name !== last))
}

module.exports = { surprises }
