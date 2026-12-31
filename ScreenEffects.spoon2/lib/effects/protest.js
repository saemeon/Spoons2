// People with slogans come from one side and police with shields from the other. They stop, the
// people shout, and some throw tomatoes and stones, which burst on the shields or bounce off. Then the police
// go back, and the people march on.

"use strict"

const { many, choose, signs } = require("../shapes.js")
const { worldOn } = require("../scene.js")
const { crossing } = require("../actors/crossing.js")
const { Missile, HITS } = require("../actors/missile.js")
const { Meeting } = require("../actors/meeting.js")
const { Burst } = require("../actors/burst.js")
const { MISSILES } = require("../kinds/missiles.js")
const { acting, BODIES } = require("../kinds/human/human.js")
const { cheer, toss, rest } = require("../kinds/human/arms.js")
const { placard, megaphone, flag, shield } = require("../kinds/things.js")

const WALK = 165        // the speed of all
const GAP = 88          // from one of the people to the next
const START = 170       // so far out the first ones begin
const FRONT = 0.5       // where the first of the people stop, as a share of the width
const BETWEEN = 330     // from there to the police
const LINE = 62         // from one of the police to the next
const SHOUT = 11        // seconds that they stand there
const LONGEST = 24      // signs in a slogan
const LOW = 205         // the heights of the signs, so that they do not hide each other
const HIGH = 262

/** Seconds until one who walks a way stands there. */
const timeFor = (way) => way / WALK

const anybody = (random) => choose(random, /** @type {(keyof typeof BODIES)[]} */ (Object.keys(BODIES)))
const adult = (random) => choose(random, /** @type {(keyof typeof BODIES)[]} */ (["man", "woman"]))

/** What the people do: they come, do something there, and march on when the first one does. */
function plan(arrives, there, first) {
    const march = { speed: WALK, lasts: 60, next: ["march"] }
    const waits = Object.fromEntries(Object.entries(there).map(([key, doing]) => [key, { speed: 0, stands: true, on: { march: "march" }, ...doing }]))
    return {
        come: { speed: WALK, lasts: arrives, next: [first] },
        ...waits,
        march,
    }
}

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {{ text: string }} options The slogans, with `|` between them
 * @returns {import("../scene.js").Cast}
 */
function protest(size, random, { text }) {
    const slogans = text.split("|").map((slogan) => slogan.trim()).filter(Boolean)
    const long = slogans.find((slogan) => signs(slogan).length > LONGEST)
    if (long) throw new Error(`ScreenEffects: a slogan has at most ${LONGEST} letters, not "${long}"`)

    const { w, h } = worldOn(size)
    /** @type {1 | -1} */
    const facing = random() < 0.5 ? 1 : -1
    const ground = h - 8
    const at = (x) => ({ x: facing > 0 ? x : w - x, y: ground, facing })

    const arrives = timeFor(START + w * FRONT)
    /** @returns {Record<string, import("../kinds/human/human.js").Does>} */
    const shouting = (uses) => plan(arrives, { shout: { uses, lasts: 60, next: ["shout"] } }, "shout")

    // The one at the front has a megaphone, and says when it goes on.
    const leader = acting(random, { body: adult(random), has: megaphone, does: {
        ...plan(arrives, { shout: { lasts: SHOUT, next: ["march"] } }, "shout"),
        march: { speed: WALK, lasts: 60, next: ["march"], tells: { message: "march" } },
    } })
    const withSlogan = (index) => {
        const height = index % 2 ? HIGH : LOW
        const slogan = slogans[index % slogans.length]
        return acting(random, { body: anybody(random), has: placard(slogan, height), does: shouting(placard(slogan, height, 7)) })
    }
    const withFlag = () => acting(random, { body: anybody(random), has: flag, does: shouting(flag) })
    const throwing = () => acting(random, { body: adult(random), does: plan(arrives, {
        shout: { gesture: cheer, lasts: [0.8, 2.4], next: ["toss"] },
        // The hand is in front after half of the 0.8 seconds.
        toss: { gesture: toss, seconds: 0.8, lasts: 0.75, next: ["shout"], tells: { message: "throw", delay: 0.4 } },
    }, "shout") })

    const kinds = [leader, throwing(), ...slogans.length ? [withSlogan(0), withSlogan(1)] : [], throwing(), ...slogans.length ? [withSlogan(2), withSlogan(3)] : [], withFlag(), ...slogans.length ? [withSlogan(4)] : []]
    const people = kinds.map((kind, index) => crossing(kind, at(-START - index * GAP), random))

    const way = START + w * (1 - FRONT) - BETWEEN
    const police = many(5, (index) => {
        const kind = acting(random, { body: adult(random), has: shield(false), inUniform: true, does: {
            come: { speed: WALK, lasts: timeFor(way), next: ["guard"] },
            guard: { gesture: rest, stands: true, speed: 0, lasts: 60, next: ["guard"], on: { "look out": "raise", march: "leave" } },
            raise: { uses: shield(true), stands: true, speed: 0, lasts: 0.9, next: ["guard"], on: { "look out": "raise", march: "leave" } },
            leave: { speed: WALK * 1.25, lasts: 60, next: ["leave"], turns: true },
        } })
        const start = at(w + START + index * LINE)
        return crossing(kind, { ...start, facing: /** @type {1 | -1} */ (-facing) }, random)
    })

    const throwers = [people[1], people[slogans.length ? 4 : 2]]
    const thrown = throwers.map((thrower) => {
        // One throws again only when the last burst is over, so they can share it.
        const kinds = [MISSILES.tomato, MISSILES.stone]
        const bursts = kinds.map(({ burst }) => new Burst(burst, facing, random))
        return { missiles: many(5, (turn) => new Missile(kinds[turn % 2], thrower, police, bursts[turn % 2], turn, random)), bursts }
    })
    const missiles = thrown.flatMap((each) => each.missiles)
    const bursts = thrown.flatMap((each) => each.bursts)
    return { actors: [...police, ...people, ...missiles, ...bursts], others: [new Meeting(missiles, police.slice(0, 1), HITS)] }
}

module.exports = protest
