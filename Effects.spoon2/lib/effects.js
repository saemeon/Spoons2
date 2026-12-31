// The effects, by name. Each one makes an act (see player.js) for a screen of a size, or null if
// there is nothing to show. None of them touches `hs`.

"use strict"

const timeline = require("./timeline.js")

/**
 * `random` gives 0 to 1.
 * @typedef {(size: { w: number, h: number }, random: () => number, text: string) => import("./player.js").Act | null} Effect
 */

/**
 * An effect that knows from the start what happens when.
 * @param {(size: { w: number, h: number }, random: () => number, text: string) => import("./timeline.js").Part[]} make
 * @returns {Effect}
 */
function timed(make) {
    return (size, random, text) => {
        const parts = make(size, random, text)
        return parts.length ? timeline.act(parts) : null
    }
}

/** @type {Record<string, Effect>} */
const effects = {
    confetti: timed(require("./effects/confetti.js")),
    fireworks: timed(require("./effects/fireworks.js")),
    snow: timed(require("./effects/snow.js")),
    rain: timed(require("./effects/rain.js")),
    thunder: timed(require("./effects/thunder.js")),
    emoji: timed(require("./effects/emoji.js")),
    birds: require("./effects/birds.js"),
    horses: require("./effects/horses.js"),
    beaver: require("./effects/beaver.js"),
}

module.exports = { effects }
