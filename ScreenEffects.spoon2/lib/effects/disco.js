// A disco: a ball and coloured light, a DJ on a stage with wheels, a row of dancers with a star in its
// middle, and a crowd in front that one sees from behind. All are on the same beat.

"use strict"

const { many, between, choose } = require("../shapes.js")
const { worldOn } = require("../scene.js")
const { DANCE } = require("../beat.js")
const { lights } = require("../lights.js")
const { dancer } = require("../actors/dancer.js")
const { acting, bodyOf, starOf } = require("../kinds/human/human.js")
const { run } = require("../kinds/human/moves.js")
const { dance, anyMoves } = require("../kinds/human/dance.js")
const { decks } = require("../kinds/decks.js")

const COUNT = 5
const APART = 200
// How high the dancers and the DJ stand over the lower edge
const FLOOR = 95
const STAGE = 250

const CROWD = 18
// So many times larger than the dancers, as they are nearer
const NEARER = 1.35
const SHADOWS = ["#17121f", "#1f1829", "#120e18"]
const UPPER = ["farArm", "torso", "head", "hair", "nearArm"]

/** Only the upper body of someone, dark against the light. @returns {ReturnType<typeof acting>} */
function shadow(kind) {
    return { ...kind, colors: SHADOWS, size: kind.size * NEARER, limbs: kind.limbs.filter(({ name }) => UPPER.includes(name)).map(({ name }) => ({ name })) }
}

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ style?: string, bpm: number }} options
 * @returns {import("../scene.js").Cast}
 */
function disco(size, random, { style, bpm }) {
    const { w, h } = worldOn(size)
    const facing = random() < 0.5 ? 1 : -1
    const middle = { x: w / 2, facing: /** @type {1 | -1} */ (facing), bpm }
    const running = { gesture: run }

    const dj = dancer(random, {
        ...middle, x: w / 2 - facing * 30, y: h - STAGE,
        make: (does) => acting(random, { body: bodyOf(random, style, { isAdult: true }), has: decks, does }),
        moving: { stands: true, seconds: 120 / bpm }, dancing: { stands: true, beats: 2 },
    })
    const dancing = dance(anyMoves(random, DANCE))
    const star = dance(["disco", "disco", "spin", "disco", "kick", "kick", "spin", "jump"])
    const row = many(COUNT, (index) => {
        const isStar = index === (COUNT - 1) / 2
        return dancer(random, {
            ...middle, x: w / 2 + (index - (COUNT - 1) / 2) * APART, y: h - FLOOR,
            make: (does) => acting(random, { body: isStar ? starOf(style) : bodyOf(random, style), does }),
            moving: running, dancing: isStar ? star : dancing,
        })
    })
    // Each half comes from its side, looks to the middle, and goes back.
    const crowd = many(CROWD, (index) => {
        const x = w * (index + between(random, 0.2, 0.8)) / CROWD
        return dancer(random, {
            x, y: h + between(random, 85, 115), facing: x < w / 2 ? 1 : -1, bpm, turns: true,
            make: (does) => shadow(acting(random, { body: bodyOf(random, style, { isAdult: true }), does })),
            moving: running, dancing: dance([choose(random, /** @type {const} */ (["pump", "step", "sway"]))]),
        })
    })
    return { parts: lights(size, random, bpm), actors: [dj, ...row, ...crowd] }
}

module.exports = disco
