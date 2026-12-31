// The effects, by name. Each one makes a cast (see scene.js) for a screen of a size. None of them
// touches `hs`.

"use strict"

/**
 * `random` gives 0 to 1. `text` is what falls or is carried, `type` one of several sorts,
 * `band` whether there is music in front, `style` how the people look, and
 * `colors` which set of colours the banner has. `bpm` is the tempo of a dance, in beats per minute.
 * `windows` gives the frames of the windows on the screen, from the front to the back.
 * @typedef {{ text: string, type?: string, band?: boolean, style?: string, colors?: string, bpm: number, windows?: () => import("./ledges.js").Frame[] }} Options
 * @typedef {(size: { w: number, h: number }, random: () => number, options: Options) => import("./scene.js").Cast} Effect
 */

/**
 * An effect whose parts are known from the start.
 * @param {(size: { w: number, h: number }, random: () => number, options: Options) => import("./timeline.js").Part[]} make
 * @returns {Effect}
 */
function fixed(make) {
    return (size, random, options) => ({ parts: make(size, random, options) })
}

const races = require("./effects/races.js")

/** @type {Record<string, Effect>} */
const effects = {
    confetti: fixed(require("./effects/confetti.js")),
    fireworks: fixed(require("./effects/fireworks.js")),
    snow: fixed(require("./effects/snow.js")),
    rain: fixed(require("./effects/rain.js")),
    thunder: fixed(require("./effects/thunder.js")),
    emoji: fixed(require("./effects/emoji.js")),
    birds: require("./effects/birds.js"),
    horses: require("./effects/horses.js"),
    horserace: races.horserace,
    dograce: races.dograce,
    beaver: require("./effects/beaver.js"),
    people: require("./effects/people.js"),
    runners: require("./effects/runners.js"),
    disco: require("./effects/disco.js"),
    concert: require("./effects/concert.js"),
    dancers: require("./effects/dancers.js"),
    protest: require("./effects/protest.js"),
    chase: require("./effects/chase.js"),
    gift: require("./effects/gift.js"),
    zoo: require("./effects/zoo.js"),
    rocket: require("./effects/rocket.js"),
    balloons: require("./effects/balloons.js"),
    hearts: fixed(require("./effects/hearts.js")),
    fruit: require("./effects/fruit.js"),
    blizzard: fixed(require("./effects/blizzard.js")),
    cat: require("./effects/cat.js"),
    rooftops: require("./effects/rooftops.js"),
    insects: require("./effects/insects.js"),
    spider: require("./effects/spider.js"),
    glass: require("./effects/glass.js"),
    termites: require("./effects/termites.js"),
    beer: fixed(require("./effects/beer.js")),
    mower: require("./effects/mower.js"),
    toasters: require("./effects/toasters.js"),
    lasers: fixed(require("./effects/lasers.js")),
    spotlight: require("./effects/spotlight.js"),
    banner: require("./effects/banner.js"),
}

module.exports = { effects }
