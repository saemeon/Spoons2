// Someone gives a present to someone else, and they walk off together. Or it is put down, and
// someone who comes by finds it.

"use strict"

const { choose, signs } = require("../shapes.js")
const { worldOn } = require("../scene.js")
const { crossing } = require("../actors/crossing.js")
const { Prop } = require("../actors/prop.js")
const { propOf } = require("../kinds/props.js")
const { Meeting } = require("../actors/meeting.js")
const { acting, bodyOf } = require("../kinds/human/human.js")
const { carry, cheer, reach, stoop, rest, wave } = require("../kinds/human/arms.js")

const WALK = 165        // the speed of all
const START = 170       // so far out they begin
const LATER = 560       // so far behind is the one who finds it

const stands = { stands: true, speed: 0 }
const goesOn = { speed: WALK, lasts: 60 }

/**
 * What the one does who has a present now: is glad, and carries it away.
 * @type {Record<string, import("../kinds/human/human.js").Does>}
 */
const GLAD = {
    cheer: { gesture: cheer, ...stands, lasts: [1.2, 1.6], next: ["carry"] },
    carry: { gesture: carry, ...goesOn, next: ["carry"] },
}

/**
 * Each type says what the one with the present does, and what the other one does. The two get
 * `message` when they meet, or the other one and the present do.
 * @type {Record<string, { gives: Record<string, import("../kinds/human/human.js").Does>, gets: Record<string, import("../kinds/human/human.js").Does> }>}
 */
const TYPES = {
    hand: {
        gives: {
            come: { gesture: carry, ...goesOn, next: ["come"], on: { meet: "give" } },
            give: { gesture: reach, seconds: 1.5, ...stands, lasts: 1.4, next: ["wave"] },
            wave: { gesture: wave, ...stands, lasts: 1.2, next: ["leave"] },
            leave: { ...goesOn, next: ["leave"], turns: true },
        },
        gets: {
            come: { ...goesOn, next: ["come"], on: { meet: "get" } },
            // The hands are out after half of the time.
            get: { gesture: reach, seconds: 1.5, ...stands, lasts: 1.4, next: ["cheer"], tells: { message: "take", within: 220, delay: 0.75 } },
            ...GLAD,
        },
    },
    found: {
        gives: {
            come: { gesture: carry, speed: WALK, lasts: 6, next: ["putDown"] },
            // The hand is at the ground after half of the time.
            putDown: { gesture: stoop, seconds: 1.2, ...stands, lasts: 1.15, next: ["leave"], tells: { message: "drop", delay: 0.6 } },
            leave: { ...goesOn, next: ["leave"] },
        },
        gets: {
            come: { ...goesOn, next: ["come"], on: { meet: "wonder" } },
            wonder: { gesture: rest, ...stands, lasts: 0.8, next: ["pickUp"] },
            pickUp: { gesture: stoop, seconds: 1.2, ...stands, lasts: 1.15, next: ["cheer"], tells: { message: "take", within: 160, delay: 0.6 } },
            ...GLAD,
        },
    },
}

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ text: string, type?: string, style?: string }} options The present is one of the emoji in `text`
 * @returns {import("../scene.js").Cast}
 */
function gift(size, random, { text, type = "hand", style }) {
    if (!Object.hasOwn(TYPES, type)) throw new Error(`ScreenEffects: there is no gift "${type}", only ${Object.keys(TYPES).join(", ")}`)
    const presents = signs(text).filter((sign) => sign.trim())
    if (!presents.length) return {}

    const { w, h } = worldOn(size)
    /** @type {1 | -1} */
    const facing = random() < 0.5 ? 1 : -1
    const at = (x) => ({ x: facing > 0 ? x : w - x, y: h - 8, facing })
    const { gives, gets } = TYPES[type]
    const one = (does) => acting(random, { body: bodyOf(random, style), does })

    const giver = crossing(one(gives), at(-START), random)
    const other = type === "hand"
        ? crossing(one(gets), { ...at(w + START), facing: /** @type {1 | -1} */ (-facing) }, random)
        : crossing(one(gets), at(-START - LATER), random)
    const present = new Prop(propOf(choose(random, presents)), giver, random)
    // One stops a little after the meeting, so it is further away than the hand gets.
    const meeting = type === "hand"
        ? new Meeting([giver], [other], { message: "meet", within: 125 })
        : new Meeting([present], [other], { message: "meet", within: 30, at: { x: 42, y: -14 } })
    return { actors: [giver, other, present], others: [meeting] }
}

module.exports = gift
