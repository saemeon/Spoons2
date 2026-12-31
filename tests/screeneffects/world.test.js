"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const views = require("../../ScreenEffects.spoon2/lib/world/views.js")
const { smooth, bones } = require("../../ScreenEffects.spoon2/lib/world/outline.js")
const animals = require("../../ScreenEffects.spoon2/lib/world/animal.js")
const { flock, neighbours } = require("../../ScreenEffects.spoon2/lib/world/flock.js")
const { walk } = require("../../ScreenEffects.spoon2/lib/world/walk.js")
const { act, placed, move, sizeOn, LIMIT } = require("../../ScreenEffects.spoon2/lib/world/world.js")
const { effects } = require("../../ScreenEffects.spoon2/lib/effects.js")
const { always, near } = require("./help.js")

// A box that walks and stops.
const BOX = [[0, 0], [10, 0], [10, -10], [0, -10]]
const CREATURE = {
    limbs: [{ name: "box" }, { name: "hat", color: "#ff0000" }],
    size: 1, colors: ["#406080"], tilts: false,
    behaviours: {
        walk: { views: [{ box: BOX, hat: BOX }, { box: BOX.map(([x, y]) => [x + 4, y]), hat: BOX }], cycle: 2, speed: 100, lasts: 3, then: ["stop"] },
        stop: { views: [{ box: BOX, hat: BOX }], cycle: 1, speed: 0, lasts: 1, then: ["walk", "stop"] },
    },
}
const animal = (more = {}) => ({ ...animals.create(CREATURE, { x: 0, y: 0, facing: 1 }, always(0)), vx: 0, ...more })

/** Numbers from 0 to 1 that look random, but are the same each time. */
function seeded(seed) {
    let state = seed
    return () => (state = (state * 48271) % 2147483647) / 2147483647
}

describe("views", () => {
    it("blends between the views of a list, and from the last one back to the first", () => {
        const list = CREATURE.behaviours.walk.views
        const left = (phase) => views.at(list, phase).box[0][0]
        // The second view, 4 to the right, is at 0.5.
        near([0, 0.25, 0.5, 0.75].map(left), [0, 2, 4, 2])
    })
    it("keeps a limb that lies still as it is", () => {
        assert.equal(views.at(CREATURE.behaviours.walk.views, 0.3).hat, BOX)
    })
    it("asks a function for the view at a phase", () => {
        assert.deepEqual(views.at((phase) => ({ box: [[phase, 1]] }), 0.3), { box: [[0.3, 1]] })
    })
})

describe("outlines", () => {
    it("goes through all points and back to the first", () => {
        const curve = smooth(BOX)
        assert.deepEqual(curve.map(({ x, y }) => [x, y]), [...BOX, BOX[0]])
        // At (10, 0), it runs along the line from (0, 0) to (10, -10), a sixth of it to each side.
        near([curve[1].c2x, curve[1].c2y, curve[2].c1x, curve[2].c1y], [10 - 10 / 6, 10 / 6, 10 + 10 / 6, -10 / 6])
    })
    it("hangs a leg down at 0 degrees and swings it forward at 90", () => {
        near(bones([0, 0], 2, [[10, 0, 4]]), [[1, 0], [2, 10], [-2, 10], [-1, 0]])
        near(bones([0, 0], 2, [[10, 90, 4]]), [[0, -1], [10, -2], [10, 2], [0, 1]])
    })
})

describe("an animal", () => {
    it("does one thing after the other", () => {
        const one = animal()
        const doing = [2.9, 3, 3.9, 4].map((now) => {
            animals.act(one, now, 0.1, always(0))
            return [one.doing, one.speed]
        })
        assert.deepEqual(doing, [["walk", 100], ["stop", 0], ["stop", 0], ["walk", 100]])
    })
    it("moves its views by the time, and starts them again only for something new", () => {
        const one = animal({ phase: 0.5 })
        animals.act(one, 1, 0.4, always(0))
        near(one.phase, 0.7)
        animals.begin(one, "walk", 1, always(0))
        near(one.phase, 0.7)
        animals.begin(one, "stop", 1, always(0))
        assert.equal(one.phase, 0)
    })
    it("changes its speed and its place", () => {
        const one = animal({ vx: 50 })
        move(one, { x: 100, y: 20 }, 0.5)
        near([one.vx, one.vy, one.x, one.y], [100, 10, 50, 5])
    })
    it("does not get much faster than it wants to be", () => {
        const one = animal({ vx: 100 })
        move(one, { x: 10000, y: 0 }, 0.1)
        // Faster than 1.4 times its 100, it loses 30% of 1100 in a tenth of a second.
        near(one.vx, 770)
        move(one, { x: 0, y: 0 }, 0.1)
        near(one.vx, 539)
    })
    it("is mirrored when it goes left, and points its nose up when it climbs", () => {
        const matrix = (more) => placed(animal({ x: 10, y: 20, ...more }), 2)
        near(matrix({}), { m11: 2, m12: 0, m21: 0, m22: 2, tX: 20, tY: 40 })
        near(matrix({ facing: -1 }), { m11: -2, m12: 0, m21: 0, m22: 2, tX: 20, tY: 40 })
        const creature = { ...CREATURE, tilts: true }
        // The nose is on the x axis, so m12 is how far down it goes: up is less than 0.
        assert.ok(matrix({ creature, vx: 100, vy: -100 }).m12 < -1)
        assert.ok(matrix({ creature, facing: -1, vx: -100, vy: -100 }).m12 < -1)
    })
})

describe("a flock", () => {
    const bird = (x, y, vx = 0, vy = 0) => animal({ x, y, vx, vy })

    it("keeps apart when too close, and together when further away", () => {
        const [middle, close, far, unseen] = [bird(0, 0), bird(24, 0), bird(100, 0), bird(200, 0)]
        // Half of 48 away: 0.8 * 24 - 700 * 0.5
        near(neighbours(middle, [middle, close]), { x: -330.8, y: 0 })
        near(neighbours(middle, [middle, bird(0, 24)]), { x: 0, y: -330.8 })
        near(neighbours(middle, [middle, far]), { x: 80, y: 0 })
        near(neighbours(middle, [middle, unseen]), { x: 0, y: 0 })
    })
    it("flies the way the others fly", () => {
        const one = bird(0, 0, 10, 0)
        // Two birds, above and below, that fly down with 50: 1.2 times the difference
        near(neighbours(one, [one, bird(0, 60, 10, 50), bird(0, -60, 10, 50)]), { x: 0, y: 60 })
    })
    it("gives up on a place after a time, and is over only when it has left", () => {
        const group = flock({ w: 1800, h: 1000 }, always(0.5), 1)
        const away = [bird(-5000, 0)]
        // Three places in sight, then the one far away
        for (const now of [4.1, 4.2, 4.3, 8.2]) group.update(away, now)
        assert.equal(group.over(away), false)
        group.update(away, 12.3)
        assert.equal(group.over(away), true)
        assert.equal(group.over([bird(900, 500)]), false)
        // Far to the right, a bit up or down is all the same.
        assert.ok(group.steer(bird(900, 500), []).x > 100)
    })
    it("stays together: no bird is ever far from all others", () => {
        const all = Array.from({ length: 20 }, (_, index) => bird(index % 5 * 60, Math.floor(index / 5) * 60, 100, 0))
        const group = flock({ w: 1800, h: 1000 }, seeded(5), 1)
        for (let tick = 1; tick <= 90; tick++) {
            group.update(all, tick / 15)
            const changes = all.map((one) => group.steer(one, all))
            all.forEach((one, index) => move(one, changes[index], 1 / 15))
        }
        const nearest = all.map((one) => Math.min(...all.filter((other) => other !== one).map((other) => Math.hypot(other.x - one.x, other.y - one.y))))
        assert.ok(Math.max(...nearest) < 130, `${Math.max(...nearest)} is too far`)
        assert.ok(Math.min(...nearest) > 10, `${Math.min(...nearest)} is too close`)
    })
})

describe("the world", () => {
    it("is as wide on each screen, so that animals are larger on a larger one", () => {
        assert.deepEqual(sizeOn({ w: 3600, h: 2000 }), { w: 1800, h: 1000 })
    })
    it("draws each limb in the colour of the animal or its own", () => {
        const { elements } = act([animal()], walk({ w: 100, h: 100 }), 1, always(0))
        assert.deepEqual(elements.map(({ fillColor }) => fillColor), ["#406080", "#ff0000"])
    })
    it("moves the animals by the time that has passed, and leaves outlines that stay the same", () => {
        const { next } = act([animal({ vx: 100 })], walk({ w: 1000, h: 100 }), 2, always(0))
        const { changes: [change], again } = next(0.1)
        near(again, 0.1 + 1 / 15)
        // 100 a second for a tenth, on a screen of twice the size
        near(change.attributes.get(0).transformation.tX, 20)
        // 0.05 of the way through the views: a tenth of the way to the second
        near(change.attributes.get(0).coordinates[0].x, 0.4)
        assert.equal("coordinates" in change.attributes.get(1), false)
    })
    it("does not jump after a pause of the computer", () => {
        const { next } = act([animal({ vx: 100 })], walk({ w: 1000, h: 100 }), 1, always(0))
        near(next(10).changes[0].attributes.get(0).transformation.tX, 20)
    })
    it("is over when all have walked out on the other side, and after a minute in any case", () => {
        const group = walk({ w: 1000, h: 100 })
        assert.equal(group.over([animal({ x: -170 })]), false)
        assert.equal(group.over([animal({ x: 1170 }), animal({ x: 500 })]), false)
        assert.equal(group.over([animal({ x: 1170 }), animal({ x: -170, facing: -1 })]), true)
        assert.equal(act([animal()], group, 1, always(0)).next(LIMIT + 1).again, null)
    })
})

describe("the creatures", () => {
    const PHASES = Array.from({ length: 16 }, (_, index) => index / 16)

    for (const name of ["bird", "horse", "beaver"]) {
        const creature = require(`../../ScreenEffects.spoon2/lib/creatures/${name}.js`)

        it(`${name}: has every limb in every view, always with as many points`, () => {
            const shapes = Object.values(creature.behaviours).flatMap((behaviour) => PHASES.map((phase) => {
                const view = views.at(behaviour.views, phase)
                assert.ok(Object.values(view).flat(2).every(Number.isFinite))
                return creature.limbs.map((limb) => `${limb.name} ${view[limb.name].length}`).join()
            }))
            assert.equal(new Set(shapes).size, 1)
        })
        it(`${name}: does only things that it knows`, () => {
            for (const { then } of Object.values(creature.behaviours)) assert.ok(then.length && then.every((next) => next in creature.behaviours))
        })
    }

    it("beaver: shows its face each time it slaps its tail", () => {
        const { behaviours } = require("../../ScreenEffects.spoon2/lib/creatures/beaver.js")
        const apart = ({ eye, otherEye }) => Math.abs(eye[0][0] - otherEye[0][0])
        for (const phase of PHASES) {
            assert.equal(apart(views.at(behaviours.slap.views, phase)), 14)
            assert.equal(apart(views.at(behaviours.walk.views, phase)), 0)
        }
        // It turns before it slaps, wherever it comes from.
        const before = Object.entries(behaviours).filter(([, { then }]) => then.includes("slap")).map(([name]) => name)
        assert.deepEqual(before, ["turn"])
    })

    for (const name of ["birds", "horses", "beaver"]) {
        it(`${name}: come from out of sight, cross the screen, and leave before the limit`, () => {
            for (let seed = 1; seed <= 10; seed++) {
                const { elements, next } = effects[name]({ w: 1800, h: 1100 }, seeded(seed * 7919), "")
                const inSight = (matrix) => matrix.tX > -35 && matrix.tX < 1835
                assert.ok(!elements.some(({ transformation }) => inSight(transformation)), "starts in sight")
                let [now, seen] = [0, false]
                for (;;) {
                    const { changes, again } = next(now)
                    if (again === null) break
                    seen ||= [...changes[0].attributes.values()].some(({ transformation }) => transformation.tX > 300 && transformation.tX < 1500)
                    now = again
                }
                assert.ok(seen, "never came")
                assert.ok(now < LIMIT, "stayed until the limit")
            }
        })
    }
})
