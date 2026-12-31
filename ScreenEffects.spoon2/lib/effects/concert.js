// A concert: a band on a stage that rolls in, light from above, and a crowd in front. All are on the same beat.

"use strict"

const { worldOn } = require("../scene.js")
const { lights } = require("../lights.js")
const { crowd } = require("../crowd.js")
const { dancer } = require("../actors/dancer.js")
const { acting, bodyOf } = require("../kinds/human/human.js")
const { lead, bass, microphone, drums, RISER, STAGE } = require("../kinds/band.js")

// How high the floor of the stage is over the lower edge
const FLOOR = 205

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ text: string, style?: string, bpm: number }} options `text` is the name of the band
 * @returns {import("../scene.js").Cast}
 */
function concert(size, random, { text, style, bpm }) {
    const { w, h } = worldOn(size)
    const facing = random() < 0.5 ? 1 : -1
    const middle = (STAGE.left + STAGE.right) / 2
    /** Someone who plays, so far ahead of the drummer. All stand on the stage, so it brings them. */
    const plays = (has, ahead, up = 0) => dancer(random, {
        x: w / 2 + facing * (ahead - middle), y: h - FLOOR - up, facing, bpm,
        make: (does) => acting(random, { body: bodyOf(random, style, { isAdult: true }), has, does }),
        moving: { stands: true, seconds: 120 / bpm }, dancing: { stands: true, beats: 2 },
    })
    const band = [plays(drums(text), 0, RISER), plays(lead, -130), plays(bass, 300), plays(microphone, 175)]
    return { parts: lights(size, random, bpm, { hasBall: false }), actors: [...band, ...crowd(size, random, { style, bpm, moves: ["pump", "pump", "sway", "jump"] })] }
}

module.exports = concert
