"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { scene, worldOn, TICK, LIMIT } = require("../../ScreenEffects.spoon2/lib/scene.js")
const { Vector, EntityManager } = require("../../ScreenEffects.spoon2/lib/engine/index.js")
const { Burst } = require("../../ScreenEffects.spoon2/lib/actors/burst.js")
const { Meeting } = require("../../ScreenEffects.spoon2/lib/actors/meeting.js")
const { Missile, HITS } = require("../../ScreenEffects.spoon2/lib/actors/missile.js")
const { MISSILES } = require("../../ScreenEffects.spoon2/lib/kinds/missiles.js")
const { propOf } = require("../../ScreenEffects.spoon2/lib/kinds/props.js")
const { Finish } = require("../../ScreenEffects.spoon2/lib/actors/finish.js")
const { Prop } = require("../../ScreenEffects.spoon2/lib/actors/prop.js")
const { crossing } = require("../../ScreenEffects.spoon2/lib/actors/crossing.js")
const { effects } = require("../../ScreenEffects.spoon2/lib/effects.js")
const { SIZE, always, near, inSight, textOf } = require("./help.js")
const { KIND, seeded } = require("./box.js")

// As wide as the world, so that a point of the world is a point on the screen.
const SCREEN = { w: 1800, h: 1100 }

const walker = (x = 0, facing = 1, kind = KIND) => crossing(kind, { x, y: 50, facing }, always(0))
const runner = (x) => walker(x, 1, { ...KIND, states: { run: { animation: "walk", speed: 1000, lasts: 99, next: ["run"] } } })
/** A part that has one step, a second long. */
const part = (name) => ({ element: { type: "oval", name }, steps: [{ at: 0.5, seconds: 1, to: { alpha: 1 } }] })

/** Plays an act to its end, and gives the time of each step and what it changes. */
function run(act) {
    const steps = []
    for (let now = 0; now !== null;) {
        const { changes, again } = act.next(now)
        assert.ok(again === null || again > now, `asks for ${now} again`)
        steps.push({ now, changes })
        now = again
    }
    return steps
}

describe("a scene", () => {
    it("has a world that is as wide on each screen, so that actors are larger on a larger one", () => {
        assert.deepEqual(worldOn({ w: 3600, h: 2000 }), { w: 1800, h: 1000 })
        const { elements } = scene([{ actors: [walker(100)] }], { w: 3600, h: 2000 })
        near([elements[0].transformation.m11, elements[0].transformation.tX], [2, 200])
    })
    it("lets actors go on in ticks of the same length", () => {
        const act = scene([{ actors: [walker()] }], SCREEN)
        assert.deepEqual(act.next(0).changes, [])
        near(act.next(TICK / 2), { changes: [], again: TICK })
        const { changes: [change], again } = act.next(2 * TICK)
        near(again, 3 * TICK)
        // 100 a second for two fifteenths of a second. The first limb also moves by itself.
        near(change.attributes.get(1).transformation.tX, 200 / 15)
        assert.deepEqual([...change.attributes.keys()], [0, 1])
    })
    it("does not jump after a pause of the computer", () => {
        const act = scene([{ actors: [walker()] }], SCREEN)
        const { changes: [change], again } = act.next(10)
        // Three ticks, and then on from there
        near(change.attributes.get(1).transformation.tX, 20)
        assert.ok(again > 10 && again <= 10 + TICK)
    })
    it("starts each entry at its time, and each keeps its own elements", () => {
        const act = scene([{ parts: [part("a")] }, { at: 2, actors: [walker(500)] }, { at: 4, parts: [part("b")] }], SCREEN)
        assert.deepEqual(act.elements.map(({ type, name }) => name ?? type), ["a", "segments", "segments", "b"])
        const first = new Map()
        for (const { now, changes } of run(act)) {
            for (const { attributes } of changes) for (const index of attributes.keys()) if (!first.has(index)) first.set(index, now)
        }
        // A part has its step half a second after its entry; an actor moves at the first tick after it.
        near([first.get(0), first.get(3)], [0.5, 4.5])
        assert.ok(first.get(1) > 2 && first.get(1) < 2 + 2 * TICK, `${first.get(1)}`)
    })
    it("puts the actors of all entries into one world", () => {
        const [one, other] = [walker(100), walker(150)]
        one.updateNeighborhood = true
        one.neighborhoodRadius = 60
        scene([{ actors: [one] }, { actors: [other] }], SCREEN).next(TICK)
        assert.equal(one.neighbors.length, 1)
        assert.equal(one.neighbors[0], other)
    })
    it("is over when its parts are done and all actors have left", () => {
        // The runner needs 1.07 seconds to get from 900 to 1970; the part needs 1.5 and a rest of 0.1.
        near(run(scene([{ actors: [runner(900)] }, { parts: [part("a")] }], SCREEN)).at(-1).now, 1.6)
        const end = run(scene([{ actors: [runner(900), runner(700)] }], SCREEN)).at(-1).now
        assert.ok(end > 1.27 - TICK && end < 1.27 + 2 * TICK, `${end}`)
    })
    it("ends at the limit when an actor never leaves", () => {
        const stands = walker(500, 1, { ...KIND, states: { stop: { animation: "stop", speed: 0, lasts: 99, next: ["stop"] } } })
        const end = run(scene([{ at: 1, actors: [stands] }], SCREEN)).at(-1).now
        assert.ok(end > LIMIT + 1 - TICK && end < LIMIT + 1 + 2 * TICK, `${end}`)
    })
    it("lets an entry wait until the one before is in the middle", () => {
        const act = scene([{ actors: [walker(600)] }, { when: "middle", at: 1, parts: [part("a")] }], SCREEN)
        const [{ now }] = run(act).filter(({ changes }) => changes.some(({ attributes }) => attributes.has(2)))
        // From 600 to 840 with 100 a second, then 1 second, and half a second until the part has its step
        assert.ok(now > 3.9 - TICK && now < 3.9 + 2 * TICK, `${now}`)
    })
    it("lets an entry wait until the one before is over, also when that never gets to the middle", () => {
        for (const when of /** @type {const} */ (["middle", "end"])) {
            const steps = run(scene([{ parts: [part("a")] }, { when, parts: [part("b")] }, { when, parts: [part("c")] }], SCREEN))
            near(steps.filter(({ changes }) => changes.length).map(({ now }) => now), [0.5, 1.6 + 0.5, 2 * 1.6 + 0.5])
        }
    })
    it("takes the actors of an entry out of the world when it is over", () => {
        const [gone, stays] = [runner(1900), walker(500)]
        const act = scene([{ actors: [gone] }, { actors: [stays] }], SCREEN)
        for (let tick = 1; tick <= 15; tick++) act.next(tick * TICK + 1e-6)
        assert.deepEqual([gone.manager, stays.manager === null], [null, false])
    })
    it("shows nothing of an effect before its time", () => {
        for (const name of ["confetti", "fireworks", "snow", "rain", "thunder", "emoji"]) {
            const { parts } = effects[name](SIZE, seeded(3), { text: "🎉" })
            assert.equal(inSight(parts.map(({ element }) => element)).length, 0, name)
        }
    })
})

describe("the effects with actors", () => {
    const options = { birds: {}, "birds of paper": { style: "paper" }, "birds parrots": { style: "parrot" }, "birds gulls": { style: "gull" }, "birds swans": { style: "swan" }, "birds geese": { style: "goose" }, horses: {}, horserace: {}, dograce: {}, beaver: {}, people: {}, runners: {}, "runners of paper": { style: "paper" }, dancers: { bpm: 120 }, "dancers of paper": { style: "paper", bpm: 90 }, chase: {}, protest: { text: "Yes!|More cake" }, "protest of paper": { text: "Yes!", style: "paper" }, "gift hand": { text: "🎁" }, "gift found": { text: "🎁", type: "found" }, zoo: {}, "zoo of elephants": { type: "elephant" }, "zoo of fish": { type: "fish" }, "zoo of penguins": { type: "penguin" }, "zoo of rabbits": { type: "rabbit" }, "zoo of giraffes": { type: "giraffe" }, "zoo of lions": { type: "lion" }, "zoo of kangaroos": { type: "kangaroo" }, "zoo of crocodiles": { type: "crocodile" }, "banner signs": { text: "Happy Birthday" }, "banner cloth": { text: "Happy Birthday", type: "cloth" }, "banner bunting": { text: "Happy Birthday", type: "bunting" }, "banner plane": { text: "Happy Birthday to you all", type: "plane" } }

    for (const [title, option] of Object.entries(options)) {
        it(`${title}: come from out of sight, cross the screen, and leave before the limit`, () => {
            for (let seed = 1; seed <= 6; seed++) {
                const cast = effects[title.split(" ")[0]](SCREEN, seeded(seed), option)
                const act = scene([cast], SCREEN)
                /** Whether a limb can be seen. A cloth is as long as its outline, and some things are hidden. */
                const outlines = act.elements.map(({ coordinates }) => coordinates)
                const isSeen = ({ transformation: { m11, m22, tX, tY } }, index) => {
                    if (Math.abs(m11) < 0.01) return false
                    const points = outlines[index] ?? [{ x: 0, y: 0 }]
                    const [xs, ys] = [points.map(({ x }) => tX + m11 * x), points.map(({ y }) => tY + m22 * y)]
                    // Birds can leave over the upper edge too, and a finish comes over the lower one.
                    return Math.max(...xs) > 0 && Math.min(...xs) < SCREEN.w && Math.max(...ys) > 0 && Math.min(...ys) < SCREEN.h
                }
                assert.ok(!act.elements.some(isSeen), "starts in sight")
                const steps = run(act)
                const last = new Map()
                let isInMiddle = false
                for (const { changes } of steps) {
                    for (const [index, values] of changes[0]?.attributes ?? []) {
                        last.set(index, values)
                        isInMiddle ||= values.transformation.tX > 300 && values.transformation.tX < 1500
                    }
                }
                assert.ok(isInMiddle, "never came")
                // What was thrown lies there until the end, or is too small to be seen.
                const isThrown = cast.actors.flatMap((one) => one.sprite.elements().map(() => !("mind" in one) && !(one instanceof Finish)))
                const before = act.elements.length - isThrown.length
                assert.ok(![...last].some(([index, values]) => !isThrown[index - before] && isSeen(values, index)), "ends in sight")
                assert.ok(steps.at(-1).now < LIMIT, "stayed until the limit")
            }
        })
    }

    it("horserace and dograce: six in lanes who overtake each other, one winner with its number and the cup", () => {
        const winners = new Set()
        for (const name of ["horserace", "dograce"]) for (let seed = 1; seed <= 8; seed++) {
            const { actors } = effects[name](SCREEN, seeded(seed), {})
            const world = new EntityManager()
            for (const actor of actors) world.add(actor)
            const runners = actors.filter(({ sprite }) => sprite.look.limbs.some((limb) => limb.name === "number"))
            const [finish, lure, burst, cup] = [actors[0], actors[1], actors.at(-2), actors.at(-1)]
            assert.deepEqual(runners.map(({ sprite }) => sprite.look.limbs.find((limb) => limb.name === "number").thing.layers.at(-1).text), ["1", "2", "3", "4", "5", "6"])
            const lanes = runners.map(({ position }) => position.y)
            assert.ok(lanes.every((y, index) => !index || y > lanes[index - 1]), lanes.join())

            const { facing } = runners[0].sprite
            const line = facing > 0 ? 0.72 * 1800 : 0.28 * 1800
            // Their noses are 98 ahead.
            const past = () => runners.map(({ position }) => (position.x - line) * facing + 98)
            const order = () => past().map((way, index) => [way, index]).sort(([one], [other]) => other - one).map(([, index]) => index).join()
            const orders = new Set([order()])
            assert.ok(finish.position.y - 480 > SCREEN.h * 1800 / SCREEN.w, "it begins under the edge")
            let first = null
            for (let tick = 0; tick < 200 && !finish.isGone(); tick++) {
                if (first === null) assert.deepEqual([finish.sprite.playing, cup.holder === finish, burst.isGone()], ["waits", true, true])
                // They move, and see where the others are at the next tick.
                const before = past()
                world.update(TICK)
                orders.add(order())
                if (first === null && Math.max(...past()) >= 0) {
                    if (finish.sprite.playing === "waits") continue
                    first = past().indexOf(Math.max(...past()))
                    assert.ok(before.every((way) => way < 45), before.join())
                    assert.equal(finish.sprite.playing, `won${first + 1}`)
                    assert.ok(!burst.isGone() && cup.holder === runners[first])
                }
                if (first !== null) assert.deepEqual(runners.map(({ mind }) => mind.currentState?.doing.lasts === 60), runners.map((_, index) => index === first))
                if (name === "dograce" && past().some((way) => way > -900) && first === null) assert.ok(runners.every((one) => (lure.position.x - one.position.x) * facing > 60), `${seed} at ${tick}`)
            }
            assert.ok(first !== null && finish.isGone() && past().every((way) => way > 0))
            assert.ok(orders.size > 1, `${name} ${seed}`)
            winners.add(first)
        }
        assert.ok(winners.size > 2, [...winners].join())
    })
    it("zoo: has all sorts of animals, or many of one, and refuses one that it does not have", () => {
        const count = (options) => effects.zoo(SCREEN, seeded(1), options).actors.length
        // A giraffe, two elephants, a lion, two kangaroos, five fish, three penguins, a crocodile and two rabbits
        assert.deepEqual([{}, { type: "elephant" }, { type: "fish" }, { type: "penguin" }, { type: "rabbit" }, { type: "giraffe" }, { type: "lion" }, { type: "kangaroo" }, { type: "crocodile" }].map(count), [17, 4, 14, 7, 5, 4, 4, 5, 4])
        assert.throws(() => effects.zoo(SCREEN, seeded(1), { type: "unicorn" }), /no animal "unicorn" in the zoo, only giraffe, elephant, lion, kangaroo, fish, penguin, crocodile, rabbit/)
        // The slow ones come one after the other: the lion starts 730 outside, and the giraffe 1000.
        const { actors: [giraffe, elephant, , lion] } = effects.zoo(SCREEN, seeded(1), {})
        const outside = ({ position: { x } }) => Math.max(-x, x - 1800)
        assert.deepEqual([elephant, lion, giraffe].map(outside).map(Math.round), [260, 730, 1000])
    })
    it("dancers, disco and concert: all begin to dance together, on the beat, and stop together", () => {
        // At 100 a minute a beat takes 0.6 seconds. The 4.6 seconds to come end on the eighth beat, at 4.8.
        // The dance begins 0.1 earlier, at the first tick after that, and lasts 32 beats, or 19.2 seconds.
        for (const name of ["dancers", "disco", "concert"]) for (const style of ["drawn", "paper"]) {
            const { actors } = effects[name](SCREEN, seeded(1), { style, bpm: 100, text: "Us" })
            const seen = []
            for (let tick = 1; tick <= 420; tick++) {
                for (const actor of actors) actor.update(TICK)
                const doing = new Set(actors.map(({ sprite }) => sprite.playing))
                assert.equal(doing.size, 1, `${name} at ${tick}: ${[...doing]}`)
                const [now] = doing
                if (now !== seen.at(-1)?.[0]) seen.push([now, tick])
            }
            assert.deepEqual(seen.map(([now]) => now), ["come", "dance", "leave"])
            assert.equal(seen[1][1], 71)
            assert.ok(Math.abs((seen[2][1] - seen[1][1]) * TICK - 19.2) < 0.07, `${seen[2][1]}`)
        }
    })
    it("disco: has the DJ behind the star, and a dark crowd in front on both sides that goes back", () => {
        const { actors, parts } = effects.disco(SCREEN, seeded(1), { bpm: 120 })
        const [dj, ...others] = actors
        const [row, crowd] = [others.slice(0, 5), others.slice(5)]
        const names = ({ sprite }) => sprite.look.limbs.map(({ name }) => name)
        assert.ok(names(dj).includes("record0") && names(row[2]).includes("glasses"))
        assert.equal(row.filter((one) => names(one).includes("glasses")).length, 1)
        assert.equal(crowd.length, 18)
        const starts = crowd.map(({ position }) => position.x)
        assert.ok(starts.every((x) => x < -170 || x > 1970), starts.join())
        for (let tick = 0; tick < 100; tick++) for (const actor of actors) actor.update(TICK)
        // They dance now: the star near the middle, and the crowd all over the width.
        assert.ok(Math.abs(row[2].position.x - 900) < 70, `${row[2].position.x}`)
        assert.ok(dj.position.y < row[2].position.y - 100 && crowd.every(({ position }) => position.y > row[2].position.y + 100))
        const places = crowd.map(({ position }) => position.x).sort((a, b) => a - b)
        assert.ok(places[0] < 200 && places.at(-1) > 1600 && places.every((x, index) => !index || x - places[index - 1] < 260), places.join())
        for (const one of crowd) assert.ok(one.sprite.elements().every(({ fillColor }) => parseInt(fillColor.slice(1, 3), 16) < 40))
        for (let tick = 0; tick < 420; tick++) for (const actor of actors) actor.update(TICK)
        assert.ok(crowd.every((one, index) => one.position.x < 900 === starts[index] < 900 && one.isGone(SCREEN)))
        assert.ok(parts.length > 100)
    })
    it("concert: four play on a stage that they come and leave with, before the crowd of the disco", () => {
        for (const seed of [1, 2, 3]) {
            const { actors, parts } = effects.concert(SCREEN, seeded(seed), { bpm: 120, text: "Us" })
            const [band, crowd] = [actors.slice(0, 4), actors.slice(4)]
            const names = ({ sprite }) => sprite.look.limbs.map(({ name }) => name)
            assert.deepEqual(["platform", "g-guitar", "g-guitar", "ball"].map((name, index) => names(band[index]).includes(name)), [true, true, true, true])
            assert.deepEqual([crowd.length, names(crowd[0])], [18, ["farArm", "torso", "head", "hair", "nearArm"]])
            const { facing } = band[0].sprite
            // The stage reaches from 240 behind the drummer to 420 ahead, and its floor is 24 under the drummer's feet.
            const apart = () => band.map(({ position }) => Math.round((position.x - band[0].position.x) * facing))
            const start = apart()
            assert.ok(start.every((way) => way > -240 && way < 420), start.join())
            assert.deepEqual(band.map(({ position }) => Math.round(position.y - band[0].position.y)), [0, 24, 24, 24])
            for (let tick = 0; tick < 420; tick++) {
                for (const actor of actors) actor.update(TICK)
                assert.deepEqual(apart(), start)
                // The middle of the stage is 90 ahead of the drummer, and stands in that of the screen.
                if (tick === 100) assert.ok(Math.abs(band[0].position.x + facing * 90 - 900) < 25, `${band[0].position.x}`)
            }
            // No ball, so no mirrors
            assert.equal(parts.length, 1 + 7 + 12)
        }
    })
    it("rocket: comes straight up, stands while it smokes, and flies away faster and faster", () => {
        const { actors: [rocket], parts } = effects.rocket(SCREEN, seeded(1), {})
        const { x } = rocket.position
        const at = {}
        for (let tick = 1; tick <= 150; tick++) {
            rocket.update(TICK)
            assert.ok(Math.abs(rocket.position.x - x) < 0.01, `${rocket.position.x} ${x}`)
            at[tick] = 1090 - rocket.position.y
        }
        // It rises for 2.4 seconds from 300 below the ground, and stands until 5 seconds.
        assert.ok(Math.abs(at[50]) < 40 && Math.abs(at[74] - at[50]) < 3, `${at[50]} ${at[74]}`)
        const ways = [90, 105, 120].map((tick) => at[tick] - at[tick - 15])
        assert.ok(ways[0] > 10 && ways[1] > 2 * ways[0] && ways[2] > 2 * ways[1], ways.join())
        assert.ok(rocket.isGone(SCREEN), `${rocket.position.y}`)
        const { now } = run(scene([effects.rocket(SCREEN, seeded(1), {})], SCREEN)).at(-1)
        assert.ok(now < 15, `${now}`)
        // The smoke begins when the fire does: 2.4 seconds to rise and 1 to wait.
        assert.ok(Math.abs(Math.min(...parts.map(({ steps }) => steps[0].at)) - 3.4) < 1e-9)
    })
    it("birds: come in the number that suits their look", () => {
        const counts = (style) => Array.from({ length: 30 }, (_, seed) => effects.birds(SCREEN, seeded(seed + 1), { style }).actors.length)
        for (const [style, low, high] of /** @type {const} */ ([[undefined, 25, 39], ["paper", 18, 25], ["parrot", 12, 17], ["gull", 12, 17], ["swan", 3, 5], ["goose", 7, 11]])) {
            const all = counts(style)
            assert.ok(Math.min(...all) >= low && Math.max(...all) <= high && new Set(all).size > 2, `${style}: ${all}`)
        }
    })
    it("birds: swans fly one behind the other, and geese in a V, all the way", () => {
        /** How far each is behind and below the first one, when the first is in the middle. */
        const places = (style, seed) => {
            const { actors } = effects.birds(SCREEN, seeded(seed), { style })
            const [first] = actors
            const { facing } = first.sprite
            for (let tick = 0; tick < 300 && (first.position.x - 900) * facing < 0; tick++) for (const actor of actors) actor.update(TICK)
            assert.ok(Math.abs(first.position.x - 900) < 30, `${first.position.x}`)
            return actors.map(({ position }) => [(first.position.x - position.x) * facing, position.y - first.position.y])
        }
        // The one after the first, and then to both sides in turn. Each is up to 16 out of its place.
        const expected = { swan: [[0, 0], [270, 16], [540, 32]], goose: [[0, 0], [105, -48], [105, 48], [210, -96], [210, 96], [315, -144], [315, 144]] }
        for (const [style, all] of Object.entries(expected)) for (let seed = 1; seed <= 6; seed++) {
            const seen = places(style, seed)
            for (const [index, [behind, below]] of all.entries()) {
                const [x, y] = seen[index]
                assert.ok(Math.abs(x - behind) < 17 && Math.abs(y - below) < 17, `${style} ${seed} ${index}: ${x} ${y}`)
            }
        }
    })
    it("birds: keep together, but not in one place", () => {
        for (let seed = 1; seed <= 6; seed++) {
            const { actors, others } = effects.birds(SCREEN, seeded(seed), { text: "" })
            const act = scene([{ actors, others }], SCREEN)
            for (let tick = 1; tick <= 75; tick++) act.next(tick * TICK + 1e-6)
            const nearest = actors.map(({ position }) => Math.min(...actors.filter((other) => other.position !== position).map((other) => other.position.distanceTo(position))))
            const mean = nearest.reduce((sum, each) => sum + each, 0) / nearest.length
            assert.ok(Math.max(...nearest) < 130, `${Math.max(...nearest)} is too far`)
            assert.ok(mean > 30 && mean < 80, `${mean} on average`)
        }
    })
})

describe("birds that are frightened", () => {
    it("fly away from the beaver that slaps its tail", () => {
        const [cast, animal] = [effects.birds(SCREEN, seeded(2), { text: "" }), effects.beaver(SCREEN, seeded(1), { text: "" })]
        const act = scene([cast, animal], SCREEN)
        const [beaver] = animal.actors
        for (let tick = 1; tick <= 30; tick++) act.next(tick * TICK + 1e-6)
        const mean = () => cast.actors.reduce((sum, { position }) => sum + position.distanceTo(beaver.position), 0) / cast.actors.length
        beaver.position.copy(new Vector(cast.actors[0].position.x, 1090))
        beaver.mind.changeTo("slap")
        const before = mean()
        for (let tick = 31; tick <= 37; tick++) act.next(tick * TICK + 1e-6)
        const startled = cast.actors.filter(({ mind }) => mind.in("startled"))
        assert.ok(startled.length > cast.actors.length / 2, `${startled.length} of ${cast.actors.length}`)
        assert.ok(mean() > before + 50, `${before} to ${mean()}`)
    })
})

describe("a meeting", () => {
    it("tells both when they come near, and again only after they have parted", () => {
        const got = []
        const [one, other] = [walker(0), walker(200, -1)]
        for (const [name, each] of Object.entries({ one, other })) each.handleMessage = ({ message }) => got.push(`${name} ${message}`)
        // 20 ahead of the other one, which looks to the left: at 180, 40
        const meeting = new Meeting([one], [other], { message: "hello", within: 50, at: { x: 20, y: -10 } })
        new EntityManager().add(one).add(other).add(meeting)
        const counts = [129, 131, 180, 260, 180].map((x) => {
            one.position.copy(new Vector(x, 40))
            meeting.update()
            return got.length
        })
        assert.deepEqual(counts, [0, 2, 2, 2, 4])
        assert.deepEqual(got.slice(0, 2).sort(), ["one hello", "other hello"])
    })
    it("makes the cat faster when the dog has nearly caught it", () => {
        for (let seed = 1; seed <= 6; seed++) {
            const { actors, others } = effects.chase(SCREEN, seeded(seed), { text: "" })
            const [dog, cat] = actors
            let [sprints, least] = [0, Infinity]
            let was = false
            const act = scene([{ actors, others }], SCREEN)
            for (let tick = 1; act.next(tick * TICK + 1e-6).again !== null; tick++) {
                const is = cat.mind.in("sprint")
                if (is && !was) sprints += 1
                was = is
                least = Math.min(least, dog.position.distanceTo(cat.position))
            }
            assert.ok(sprints >= 1 && least > 70, `${sprints} sprints, ${least} apart`)
        }
    })
})

describe("a protest", () => {
    /** Plays one, and gives what each step shows. */
    const watch = (look, text = "Yes!|More cake") => {
        const cast = effects.protest(SCREEN, seeded(4), { text })
        const act = scene([cast], SCREEN)
        const missiles = cast.actors.filter((one) => "thrower" in one)
        const police = missiles[0].targets
        const people = cast.actors.filter((one) => "mind" in one && !police.includes(one))
        for (let tick = 1, again = 0; again !== null; tick++) {
            again = act.next(tick * TICK + 1e-6).again
            look({ people, police, missiles, now: tick * TICK })
        }
        return { people, police, missiles }
    }

    it("has slogans on its signs, and none without a text", () => {
        const texts = ({ people }) => new Set(people.flatMap(({ sprite }) => sprite.look.limbs.flatMap(({ name, thing }) => name === "board" ? [textOf(thing)] : [])))
        assert.deepEqual([...texts(watch(() => {}))].sort(), ["More cake", "Yes!"])
        assert.equal(texts(watch(() => {}, " | ")).size, 0)
        assert.throws(() => effects.protest(SCREEN, seeded(4), { text: `ok|${"x".repeat(25)}` }), /at most 24 letters/)
    })
    it("keeps people and police apart, until the police go back and the people march on", () => {
        let least = Infinity
        const { people, police } = watch(({ people, police }) => {
            for (const one of people) for (const other of police) least = Math.min(least, one.position.distanceTo(other.position))
        })
        assert.ok(least > 200, `${least}`)
        const side = (all) => new Set(all.map(({ position }) => position.x > 900))
        assert.equal(side([...people, ...police]).size, 1)
    })
    it("lets things fly to the police, who raise their shields in time", () => {
        const found = { hits: 0, mostInAir: 0 }
        const before = new Map()
        const { missiles } = watch(({ police, missiles }) => {
            // The two who throw have one in the air each, at most.
            found.mostInAir = Math.max(found.mostInAir, missiles.filter(({ state }) => state === "flies").length)
            for (const one of missiles) {
                const away = Math.abs(one.position.x - police[0].position.x)
                if (before.get(one) === "flies" && one.state !== "flies") {
                    if (one.position.y === 1100 - 8 - 8) {
                        // It hits the ground only when they have left.
                        assert.ok(police[0].mind.in("leave"))
                    } else {
                        found.hits += 1
                        assert.equal(one.state, one.kind.shatters ? "shattered" : "falls")
                        assert.ok(police.every(({ mind }) => mind.in("raise")))
                        // The hit is within 36 of a place 38 before the feet and 95 up.
                        // A stone may have bounced for a tick already.
                        assert.ok(Math.hypot(away - 38, police[0].position.y - 95 - one.position.y) < 36 + 20)
                    }
                }
                before.set(one, one.state)
            }
        })
        assert.ok(found.hits >= 4 && found.mostInAir === 2, JSON.stringify(found))
        // In the end the stones lie on the ground, and nothing is left of the tomatoes.
        const [stones, tomatoes] = [false, true].map((shatters) => missiles.filter(({ kind, state }) => kind.shatters === shatters && state !== "waits"))
        assert.ok(stones.length && stones.every(({ state, position }) => state === "lies" && position.y === 1100 - 8 - 8))
        assert.ok(tomatoes.length && tomatoes.every(({ state, sprite }) => state === "shattered" && sprite.size < 0.01))
    })
    it("lets a thing fall to the ground when its target has left", () => {
        for (const kind of [MISSILES.tomato, MISSILES.stone]) {
            const [thrower, target] = [walker(300), walker(700, -1)]
            const burst = new Burst(kind.burst, 1, always(0.5))
            const missile = new Missile(kind, thrower, [target], burst, 0, always(0.5))
            const manager = new EntityManager().add(burst).add(missile).add(new Meeting([missile], [target], HITS))
            missile.handleMessage({ sender: thrower, message: "throw" })
            manager.update(1)
            target.position.copy(new Vector(1200, 50))
            manager.update(0.2)
            assert.deepEqual([missile.state, burst.isGone()], ["flies", true])
            manager.update(0.5)
            near(missile.position.y, 50 - 8)
            assert.deepEqual([missile.state, burst.isGone()], kind.shatters ? ["shattered", false] : ["lies", true])
        }
    })
    it("shows what was hidden in its place, and does not blend it there from afar", () => {
        const cast = effects.protest(SCREEN, seeded(4), { text: "Yes!" })
        const act = scene([cast], SCREEN)
        const before = act.elements.map(({ transformation }) => transformation)
        let appeared = 0
        for (let tick = 1, again = 0; again !== null; tick++) {
            const step = act.next(tick * TICK + 1e-6)
            again = step.again
            for (const [index, { transformation }] of step.changes.flatMap(({ attributes }) => [...attributes])) {
                const last = before[index]
                before[index] = transformation
                if (Math.abs(last.m11) > 0.01 || Math.abs(transformation.m11) < 0.01) continue
                appeared += 1
                const way = Math.hypot(transformation.tX - last.tX, transformation.tY - last.tY)
                assert.ok(way < 60, `${act.elements[index].type} ${index} comes from ${way} away`)
            }
        }
        assert.ok(appeared > 10, `${appeared}`)
    })
    it("shows a burst where something hits, for a moment, and again at the next hit", () => {
        const manager = new EntityManager()
        const [burst, thing] = [new Burst(MISSILES.tomato.burst, 1, always(0.5)), walker(300)]
        manager.add(burst).add(thing)
        const isSeen = () => burst.sprite.size === 1
        assert.deepEqual([isSeen(), burst.isGone()], [false, true])
        for (let count = 0; count < 2; count++) {
            thing.sendMessage(burst, "hit")
            near([burst.position.x, burst.position.y, burst.sprite.phase], [thing.position.x, 50, 0])
            manager.update(0.5)
            assert.deepEqual([isSeen(), burst.isGone()], [true, false])
            // It takes 0.7 seconds.
            manager.update(0.25)
            assert.deepEqual([isSeen(), burst.isGone()], [false, true])
        }
    })
})

describe("a thing of its own", () => {
    /** Someone who stands, with a hand 30 ahead and 40 up. */
    const holder = (x, facing) => {
        const { limbs, size, colors, animations, states } = KIND
        const frames = [{ ...animations.stop.frames[0], hand: [[30, -40]] }]
        return walker(x, facing, { limbs, size, colors, animations: { stop: { frames, duration: 1 } }, states: { stop: states.stop, walk: { ...states.stop } } })
    }
    const place = ({ position: { x, y } }) => [x, y]

    it("is in the hand, goes over to one who takes it, and lies where it is dropped", () => {
        const [one, other] = [holder(100, 1), holder(200, -1)]
        const thing = new Prop({ emoji: "🎁", size: 50, hold: [0, 0] }, one, always(0))
        near(place(thing), [130, 10])
        one.position.copy(new Vector(110, 50))
        thing.update(TICK)
        near(place(thing), [140, 10])

        thing.handleMessage({ sender: other, message: "take" })
        // From 140 to 170. In a tick it goes 9 / 15 of the way that is left.
        thing.update(TICK)
        near(place(thing), [158, 10])
        thing.update(TICK)
        near(place(thing), [165.2, 10])

        // Only the one who holds it can drop it.
        assert.equal(thing.handleMessage({ sender: one, message: "drop" }), false)
        assert.equal(thing.holder, other)
        thing.handleMessage({ sender: other, message: "drop" })
        other.position.copy(new Vector(900, 50))
        for (let tick = 0; tick < 30; tick++) thing.update(TICK)
        near(place(thing), [165.2, 50 - 21])
        // One who has it already does not take it again.
        thing.handleMessage({ sender: one, message: "take" })
        assert.equal(thing.handleMessage({ sender: one, message: "take" }), false)
    })
    it("is held where its kind says, on either side", () => {
        const kind = propOf("🎈")
        assert.deepEqual([kind, propOf("🎁")], [{ emoji: "🎈", size: 44, hold: [0, -22] }, { emoji: "🎁", size: 34, hold: [0, 0] }])
        const held = { ...kind, hold: /** @type {[number, number]} */ ([5, -22]) }
        near(place(new Prop(held, holder(100, 1), always(0))), [135, -12])
        near(place(new Prop(held, holder(100, -1), always(0))), [65, -12])
    })
    it("changes hands in each type of gift, near both hands, and leaves with the new one", () => {
        for (const style of ["drawn", "paper"]) for (const type of ["hand", "found"]) for (let seed = 1; seed <= 12; seed++) {
            const what = `${style} ${type} ${seed}`
            const cast = effects.gift(SCREEN, seeded(seed), { text: "🎁", type, style })
            const [giver, other, present] = cast.actors
            const holders = [present.holder]
            let lay = 0
            const act = scene([cast], SCREEN)
            for (let tick = 1, again = 0; again !== null; tick++) {
                const before = place(present)
                again = act.next(tick * TICK + 1e-6).again
                if (present.holder === null) lay += TICK
                if (present.holder !== holders.at(-1)) {
                    holders.push(present.holder)
                    if (present.holder) {
                        const [x, y] = other.sprite.pointOf("hand")
                        const way = Math.hypot(other.position.x + x - before[0], other.position.y + y - before[1])
                        assert.ok(way < 45, `${what}: ${way} from the hand`)
                        // The two do not stand in each other.
                        if (type === "hand") assert.ok(giver.position.distanceTo(other.position) > 60, what)
                    }
                }
            }
            assert.deepEqual(holders, type === "hand" ? [giver, other] : [giver, null, other], what)
            // They leave together, or go the same way.
            assert.ok((giver.position.x < 0) === (other.position.x < 0), what)
            assert.ok(type === "hand" || lay > 1, `${what}: lay for ${lay}`)
            assert.ok(present.position.x < 0 || present.position.x > SCREEN.w, `${what}: ${present.position.x}`)
        }
    })
    it("is one of the given emoji, and a wrong type or style is refused", () => {
        const present = effects.gift(SCREEN, always(0.9), { text: "🎁 🌹" }).actors[2]
        assert.equal(textOf(present.sprite.look.limbs[0].thing), "🌹")
        assert.deepEqual(effects.gift(SCREEN, always(0), { text: " " }), {})
        assert.throws(() => effects.gift(SCREEN, always(0), { text: "🎁", type: "post" }), /no gift "post", only hand, found/)
        assert.throws(() => effects.people(SCREEN, always(0), { text: "", style: "clay" }), /no style "clay", only drawn, paper/)
    })
})

describe("a banner", () => {
    const banner = (text, type, random = always(0), band = false, style = undefined) => effects.banner(SCREEN, random, { text, type, band, style })
    /** The texts from the left, with the place of each on the screen. */
    const texts = ({ actors }) => actors.flatMap(({ position, velocity, sprite }) => sprite.draw(position, velocity, 1).flatMap(({ transformation }, index) => {
        const text = textOf(sprite.look.limbs[index].thing)
        return text === undefined ? [] : [{ text, x: transformation.tX }]
    })).sort((a, b) => a.x - b.x)

    it("has someone for each letter, and a gap for a space", () => {
        const found = texts(banner("Hi  you"))
        assert.deepEqual(found.map(({ text }) => text), ["H", "i", "y", "o", "u"])
        near(found.map(({ x }) => x - found[0].x), [0, 96, 288, 384, 480])
    })
    it("reads from the left, whichever way it goes, all the way", () => {
        for (const [random, facing] of [[always(0), 1], [always(0.9), -1]]) {
            const cast = banner("ABC", "signs", random)
            const act = scene([cast], SCREEN)
            for (let tick = 1; tick <= 60; tick++) act.next(tick * TICK + 1e-6)
            assert.equal(cast.actors[0].sprite.facing, facing)
            const found = texts(cast)
            assert.deepEqual(found.map(({ text }) => text), ["A", "B", "C"])
            near(found.map(({ x }) => x - found[0].x), [0, 96, 192])
        }
    })
    it("has a string of flags between two people, which reads from the left on both ways", () => {
        for (const random of [always(0), always(0.9)]) {
            const cast = banner("Hi you", "bunting", random)
            const [string, left, right] = cast.actors
            const found = texts({ actors: [string] })
            assert.deepEqual(found.map(({ text }) => text), ["H", "i", "y", "o", "u"])
            // 6 signs and a flag at each end, 54 each, and 20 more
            const half = (8 * 54 + 20) / 2
            const pole = (one) => one.position.x + one.sprite.facing * 15 * one.sprite.size
            near([pole(left), pole(right)], [string.position.x - half, string.position.x + half])
        }
    })
    it("has signs that are turned a little, each its own way, with the letter", () => {
        const { actors } = banner("Birthday", "signs", seeded(3))
        const turns = actors.map(({ position, velocity, sprite }) => {
            const index = sprite.look.limbs.findIndex(({ thing }) => thing)
            const { m11, m12 } = sprite.draw(position, velocity, 1)[index].transformation
            return Math.atan2(m12, m11) * 180 / Math.PI
        })
        assert.ok(turns.every((turn) => Math.abs(turn) <= 5), turns.join())
        assert.ok(Math.min(...turns) < -1 && Math.max(...turns) > 1, turns.join())
    })
    it("takes an emoji of several characters as one letter", () => {
        assert.deepEqual(texts(banner("👩‍👩‍👧!")).map(({ text }) => text), ["👩‍👩‍👧", "!"])
    })
    it("has a cloth between two people, whose poles are at its ends", () => {
        for (const random of [always(0), always(0.9)]) {
            for (const [style, ahead] of /** @type {const} */ ([["drawn", 15], ["paper", 26]])) {
                const { actors: [cloth, left, right] } = banner("Hi you", "cloth", random, false, style)
                assert.deepEqual(texts({ actors: [cloth, left, right] }).map(({ text }) => text), ["Hi you"])
                const half = (60 + 6 * 42 * 0.68) * 1.35 / 2
                const pole = (one) => one.position.x + one.sprite.facing * ahead * one.sprite.size
                near([pole(left), pole(right)], [cloth.position.x - half, cloth.position.x + half])
            }
        }
    })
    it("has a plane ahead of its cloth, with the rope between them", () => {
        for (const [random, facing] of [[always(0), 1], [always(0.9), -1]]) {
            const { actors: [cloth, plane] } = banner("Hi you", "plane", random)
            const half = (60 + 6 * 42 * 0.68) * 1.3 / 2
            near(plane.position.x - cloth.position.x, facing * (half + 130 * 1.3))
        }
    })
    it("has a band ahead of the people, but not with a plane", () => {
        const plays = ({ sprite }) => sprite.look.limbs.some(({ name }) => ["drum", "slide", "trumpet"].includes(name))
        for (const [random, facing] of [[always(0), 1], [always(0.9), -1]]) {
            for (const type of ["signs", "cloth", "bunting"]) {
                const { actors } = banner("Hi you", type, random, true)
                const last = Math.max(...actors.filter((one) => !plays(one)).map(({ position }) => facing * position.x))
                const band = actors.filter(plays).map(({ position }) => facing * position.x)
                assert.equal(band.length, 3)
                assert.ok(Math.min(...band) > last + 40, `${band} and ${last}`)
            }
            assert.equal(banner("Hi", "signs", random).actors.filter(plays).length, 0)
            assert.equal(banner("Hi", "plane", random, true).actors.length, 2)
        }
    })
    it("is carried by women, men and children", () => {
        const { actors } = banner("Happy Birthday", "signs", seeded(3))
        assert.equal(new Set(actors.map(({ sprite }) => sprite.size)).size, 3)
    })
    it("refuses a type it does not know and a text that is too long, and has nobody for an empty one", () => {
        assert.throws(() => banner("Hi", "balloon"), /no banner "balloon", only signs, cloth, bunting, plane/)
        assert.throws(() => effects.banner(SCREEN, always(0), { text: "Hi", colors: "mud" }), /no colours "mud", only party, pastel, gold, forest/)
        assert.throws(() => banner("x".repeat(61)), /at most 60 letters/)
        assert.deepEqual(banner("  "), {})
    })
})
