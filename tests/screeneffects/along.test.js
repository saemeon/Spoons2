"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { Along, timetable } = require("../../ScreenEffects.spoon2/lib/actors/along.js")
const { Sprite, HIDDEN } = require("../../ScreenEffects.spoon2/lib/sprites/sprite.js")
const { ledges } = require("../../ScreenEffects.spoon2/lib/ledges.js")
const { moments } = require("../../ScreenEffects.spoon2/lib/moments.js")
const { always, near } = require("./help.js")
const { KIND } = require("./box.js")

const WAY = [{ x: 0, y: 0 }, { x: 300, y: 400, stays: 2, doing: "stop" }, { x: 300, y: 500, speed: 50 }]
const USUAL = { at: 1, speed: 100, animation: "walk" }

describe("a way with a timetable", () => {
    it("knows when one is where, and what it does there", () => {
        // 500 long at 100 a second, then 2 seconds, then 100 long at 50 a second
        near(timetable(WAY, USUAL), [
            { at: 1, x: 0, y: 0, animation: "walk" }, { at: 6, x: 300, y: 400, animation: "stop" }, { at: 8, x: 300, y: 400, animation: "walk" }, { at: 10, x: 300, y: 500, animation: "walk" },
        ])
    })
    it("is followed, and one is only seen on it", () => {
        const one = new Along(KIND, timetable(WAY, USUAL), always(0))
        const seen = () => [one.position.x, one.position.y, one.sprite.name ?? null, one.sprite.size === HIDDEN].filter((value) => value !== null)
        const at = (delta) => { one.update(delta); return [one.position.x, one.position.y, one.sprite.size === HIDDEN, one.isGone()] }
        assert.ok(seen().includes(true))
        near(at(0.5), [0, 0, true, false])
        near(at(3), [150, 200, false, false])
        near(at(3.5), [300, 400, false, false])
        near(at(2), [300, 450, false, false])
        near(at(1), [300, 500, true, true])
    })
    it("can be left for another one, which begins at once", () => {
        const one = new Along(KIND, timetable(WAY, USUAL), always(0))
        one.update(3.5)
        one.follow(timetable([{ x: 150, y: 200 }, { x: 150, y: 0 }], { speed: 100, animation: "walk" }))
        one.update(0.5)
        near([one.position.x, one.position.y], [150, 150])
        assert.equal(one.isGone(), false)
        one.update(1.6)
        assert.equal(one.isGone(), true)
    })
})

describe("one that is seen from above", () => {
    it("points its head where it goes, turns the short way, and not too fast", () => {
        const one = new Sprite({ ...KIND, heads: true }, 1, always(0))
        one.play("walk")
        const angle = (velocity, delta) => {
            one.update(delta, velocity)
            const { m11, m12 } = one.draw({ x: 0, y: 0 }, velocity, 1)[0].transformation
            return Math.round(Math.atan2(m12, m11) * 180 / Math.PI)
        }
        // At most 900 degrees a second
        assert.equal(angle({ x: 0, y: 100 }, 0.05), 45)
        assert.equal(angle({ x: 0, y: 100 }, 1), 90)
        assert.equal(angle({ x: -100, y: 100 }, 1), 135)
        // From 135 over 180 to -135, not back over 0
        assert.equal(angle({ x: -100, y: -100 }, 0.05), 180)
        assert.equal(angle({ x: -100, y: -100 }, 1), -135)
        assert.equal(angle({ x: 0, y: 0 }, 1), -135)
    })
    it("does so too when it came from the right", () => {
        const one = new Sprite({ ...KIND, heads: true }, -1, always(0))
        one.play("walk")
        for (const [x, y] of [[-100, 0], [0, -100], [100, 0], [0, 100]]) {
            one.update(1, { x, y })
            const { m11, m12 } = one.draw({ x: 0, y: 0 }, { x, y }, 1)[0].transformation
            near([m11, m12], [x / 100, y / 100])
        }
    })
})

describe("the upper edges of windows", () => {
    const LEAST = { wide: 100, above: 50, below: 100 }
    const SIZE = { w: 1000, h: 800 }

    it("are places to stand on, but not where a window in front covers them", () => {
        const front = { x: 300, y: 200, w: 200, h: 300 }
        const back = { x: 100, y: 300, w: 700, h: 300 }
        assert.deepEqual(ledges([front, back], SIZE, LEAST), [{ left: 300, right: 500, y: 200 }, { left: 100, right: 300, y: 300 }, { left: 500, right: 800, y: 300 }])
        // The one behind covers nothing.
        assert.deepEqual(ledges([back, front], SIZE, LEAST), [{ left: 300, right: 500, y: 200 }, { left: 100, right: 800, y: 300 }])
    })
    it("are left out when they are too narrow, too high, too low, or beside the screen", () => {
        const window = (x, y, w) => ({ x, y, w, h: 90 })
        assert.deepEqual(ledges([window(0, 300, 99), window(0, 49, 500), window(0, 701, 500), window(950, 400, 500)], SIZE, LEAST), [])
        assert.deepEqual(ledges([window(-200, 100, 400), window(850, 400, 500)], SIZE, LEAST), [{ left: 0, right: 200, y: 100 }, { left: 850, right: 1000, y: 400 }])
    })
    it("are none where windows lie exactly on each other", () => {
        const one = { x: 0, y: 100, w: 500, h: 400 }
        assert.equal(ledges([one, one], SIZE, LEAST).length, 1)
    })
})

describe("the times of a clock", () => {
    it("are seconds since midnight", () => {
        // 17 * 3600 + 30 * 60
        assert.deepEqual(moments({ "00:00": "a", "17:30": "b" }), [{ seconds: 0, what: "a" }, { seconds: 63000, what: "b" }])
    })
})
