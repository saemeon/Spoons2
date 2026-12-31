"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { scene, worldOn, TICK, LIMIT } = require("../../ScreenEffects.spoon2/lib/scene.js")
const { Vector } = require("../../ScreenEffects.spoon2/lib/engine/index.js")
const { crossing } = require("../../ScreenEffects.spoon2/lib/actors/crossing.js")
const { effects } = require("../../ScreenEffects.spoon2/lib/effects.js")
const { SIZE, always, near, inSight } = require("./help.js")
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
        // 100 a second for two fifteenths of a second
        near(change.attributes.get(0).transformation.tX, 200 / 15)
        assert.deepEqual([...change.attributes.keys()], [0, 1])
    })
    it("does not jump after a pause of the computer", () => {
        const act = scene([{ actors: [walker()] }], SCREEN)
        const { changes: [change], again } = act.next(10)
        // Three ticks, and then on from there
        near(change.attributes.get(0).transformation.tX, 20)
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
    const options = { birds: {}, horses: {}, beaver: {}, people: {}, chase: {}, protest: { text: "Yes!|More cake" }, "banner signs": { text: "Happy Birthday" }, "banner cloth": { text: "Happy Birthday", type: "cloth" }, "banner plane": { text: "Happy Birthday to you all", type: "plane" } }

    for (const [title, option] of Object.entries(options)) {
        it(`${title}: come from out of sight, cross the screen, and leave before the limit`, () => {
            for (let seed = 1; seed <= 6; seed++) {
                const cast = effects[title.split(" ")[0]](SCREEN, seeded(seed), option)
                const act = scene([cast], SCREEN)
                /** Whether a limb can be seen. A cloth is as long as its outline. */
                const outlines = act.elements.map(({ coordinates }) => coordinates)
                const isSeen = ({ transformation: { m11, tX } }, index) => {
                    const xs = (outlines[index] ?? [{ x: 0 }]).map(({ x }) => tX + m11 * x)
                    return Math.max(...xs) > 0 && Math.min(...xs) < SCREEN.w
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
                // What was thrown lies there until the end.
                const lying = cast.actors.filter((one) => "thrower" in one).length
                assert.ok(![...last].some(([index, values]) => index < act.elements.length - lying && isSeen(values, index)), "ends in sight")
                assert.ok(steps.at(-1).now < LIMIT, "stayed until the limit")
            }
        })
    }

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

describe("a protest", () => {
    /** Plays one, and gives what each step shows. */
    const watch = (look, text = "Yes!|More cake") => {
        const cast = effects.protest(SCREEN, seeded(4), { text })
        const act = scene([cast], SCREEN)
        const missiles = cast.actors.filter((one) => "thrower" in one)
        const police = missiles[0].targets
        const people = cast.actors.filter((one) => !missiles.includes(one) && !police.includes(one))
        for (let tick = 1, again = 0; again !== null; tick++) {
            again = act.next(tick * TICK + 1e-6).again
            look({ people, police, missiles, now: tick * TICK })
        }
        return { people, police, missiles }
    }

    it("has slogans on its signs, and none without a text", () => {
        const texts = ({ people }) => new Set(people.flatMap(({ sprite }) => sprite.look.limbs.flatMap(({ name, text }) => name === "slogan" ? [text] : [])))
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
    it("lets things fly to the police, who raise their shields in time, and then lie on the ground", () => {
        let [hits, misses] = [0, 0]
        const before = new Map()
        let mostInAir = 0
        const { missiles } = watch(({ police, missiles }) => {
            // The two who throw have one in the air each, at most.
            mostInAir = Math.max(mostInAir, missiles.filter(({ state }) => state === "flies").length)
            for (const one of missiles) {
                const facing = Math.sign(police[0].position.x - one.thrower.position.x)
                if (before.get(one) === "flies" && one.state === "falls" && facing * one.velocity.x > 0) {
                    // They are gone, so it flies on.
                    misses += 1
                    assert.ok(Math.abs(one.position.x - police[0].position.x) > 76)
                } else if (before.get(one) === "flies" && one.state === "falls") {
                    hits += 1
                    assert.ok(police.every(({ mind }) => mind.in("raise")))
                    // It bounces within a tick, so it is near the place of the hit: 38 before the feet, 95 up.
                    assert.ok(Math.abs(Math.abs(one.position.x - police[0].position.x) - 38) < 30)
                    assert.ok(Math.abs(police[0].position.y - 95 - one.position.y) < 30)
                }
                before.set(one, one.state)
            }
        })
        assert.ok(hits >= 4, `${hits}`)
        assert.equal(mostInAir, 2)
        const down = missiles.filter(({ state }) => state === "lies")
        assert.equal(down.length, hits + misses)
        assert.ok(misses > 0)
        assert.ok(down.every(({ position }) => position.y === 1100 - 8 - 8))
    })
})

describe("a banner", () => {
    const banner = (text, type, random = always(0), band = false) => effects.banner(SCREEN, random, { text, type, band })
    /** The texts from the left, with the place of each on the screen. */
    const texts = ({ actors }) => actors.flatMap(({ position, velocity, sprite }) => sprite.draw(position, velocity, 1).flatMap(({ transformation }, index) => {
        const { text } = sprite.look.limbs[index]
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
    it("takes an emoji of several characters as one letter", () => {
        assert.deepEqual(texts(banner("👩‍👩‍👧!")).map(({ text }) => text), ["👩‍👩‍👧", "!"])
    })
    it("has a cloth between two people, whose poles are at its ends", () => {
        for (const random of [always(0), always(0.9)]) {
            const { actors: [cloth, left, right] } = banner("Hi you", "cloth", random)
            assert.deepEqual(texts({ actors: [cloth, left, right] }).map(({ text }) => text), ["Hi you"])
            const half = (60 + 6 * 42 * 0.68) * 1.35 / 2
            const pole = (one) => one.position.x + one.sprite.facing * 15 * one.sprite.size
            near([pole(left), pole(right)], [cloth.position.x - half, cloth.position.x + half])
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
            for (const type of ["signs", "cloth"]) {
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
        assert.throws(() => banner("Hi", "balloon"), /no banner "balloon", only signs, cloth, plane/)
        assert.throws(() => banner("x".repeat(61)), /at most 60 letters/)
        assert.deepEqual(banner("  "), {})
    })
})
