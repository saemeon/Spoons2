// The effects, by name. Each one is a function that makes parts (see timeline.js) for a screen
// of a size. None of them touches `hs`.

"use strict"

/** @type {Record<string, (size: { w: number, h: number }, random: () => number, text: string) => import("./timeline.js").Part[]>} `random` gives 0 to 1 */
const effects = {
    confetti: require("./effects/confetti.js"),
    fireworks: require("./effects/fireworks.js"),
    snow: require("./effects/snow.js"),
    rain: require("./effects/rain.js"),
    thunder: require("./effects/thunder.js"),
    emoji: require("./effects/emoji.js"),
}

module.exports = { effects }
