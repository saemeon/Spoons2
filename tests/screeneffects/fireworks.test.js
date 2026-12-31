"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const fireworks = require("../../ScreenEffects.spoon2/lib/effects/fireworks.js")
const { directions } = require("../../ScreenEffects.spoon2/lib/sparks.js")
const { duration } = require("../../ScreenEffects.spoon2/lib/timeline.js")
const { SIZE, always, near, after, inSight } = require("./help.js")

const rockets = (parts) => parts.filter(({ element }) => element.strokeColor?.hex === "#ffe2a8")

describe("fireworks", () => {
    it("starts six rockets one after the other, and four nearly at once", () => {
        const starts = rockets(fireworks(SIZE, always(0.5))).map(({ steps }) => steps[0].at)
        near(starts, [0.2, 0.95, 1.7, 2.45, 3.2, 3.95, 5.1, 5.28, 5.46, 5.64])
    })
    it("lets a rocket climb from below the screen to the place of its burst", () => {
        const [first] = rockets(fireworks(SIZE, always(0.5)))
        near(first.element.coordinates, [{ x: 500, y: 560 }, { x: 500, y: 510 }])
        // 0.365 of the height
        near(first.steps[0].to.coordinates, [{ x: 500, y: 222.5 }, { x: 500, y: 182.5 }])
    })
    it("never lights up the whole screen", () => {
        const covers = fireworks(SIZE, always(0.5)).filter(({ element }) => element.type === "rectangle")
        assert.deepEqual(covers.map(({ element }) => element.fillColor.hex), ["#050714"])
    })
    it("ends after 9.2 seconds with nothing left to see", () => {
        for (const number of [0, 0.5, 0.999]) {
            const parts = fireworks(SIZE, always(number))
            near(duration(parts), 9.2)
            assert.deepEqual(inSight(after(parts)), [])
        }
    })
})

describe("the sparks of a burst", () => {
    it("make a heart with its notch above and its tip below", () => {
        const heart = directions("heart", always(0.5))
        // At 0: 13 - 5 - 2 - 1 = 5. At half a turn: -13 - 5 + 2 - 1 = -17.
        near([heart[0], heart[22]], [{ x: 0, y: -5 / 16, inner: false }, { x: 0, y: 17 / 16, inner: false }])
    })
    it("make a flat ring around a small ball", () => {
        const ring = directions("ring", always(0.5))
        near([ring[0], ring[15], ring[30]], [{ x: 1.15, y: 0, inner: false }, { x: -1.15, y: 0, inner: false }, { x: 0.5, y: 0, inner: true }])
        assert.equal(ring.length, 44)
    })
    it("make a ball in which every third spark stays near the middle", () => {
        const ball = directions("ball", always(0))
        near(ball.slice(0, 4).map(({ x, y }) => Math.hypot(x, y)), [0.35, 0.75, 0.75, 0.35])
        assert.deepEqual([ball.length, directions("willow", always(0)).length], [60, 40])
    })
})
