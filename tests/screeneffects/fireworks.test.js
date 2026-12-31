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
    it("lets a rocket lose embers on its way, each where the rocket is then", () => {
        const embers = fireworks(SIZE, always(0.5)).filter(({ element }) => element.fillColor?.hex === "#ffc56b")
        assert.equal(embers.length, 70)
        const [{ element, steps: [lit] }, , , , , , last] = embers
        // A ninth of the 0.75 seconds is 17/81 of the way from 510 up to 182.5, as the rocket slows down.
        near([lit.at, element.frame.y + 2], [0.2 + 0.75 / 9, 510 - 327.5 * 17 / 81])
        // After seven ninths, 4/81 are left.
        near(last.element.frame.y + 2, 182.5 + 327.5 * 4 / 81)
    })
    it("lets the sparks of a split burst again, where and when they have ended", () => {
        const parts = fireworks(SIZE, always(0.5))
        // The fourth rocket starts at 2.45, bursts after 0.75, and its sparks fly for 0.7 seconds.
        const heads = (at) => parts.filter(({ element, steps }) => element.type === "oval" && element.fillColor?.hex === "#ffffff" && Math.abs(steps[0].at - at) < 1e-6)
        const [first, second] = [heads(3.2), heads(3.9)]
        assert.deepEqual([first.length, second.length], [9, 72])
        const middle = ({ x, y, w }) => [x + w / 2, y + w / 2]
        const ends = first.map(({ steps }) => middle(steps[1].to.frame))
        near(second.map(({ element }) => middle(element.frame)), ends.flatMap((end) => Array(8).fill(end)))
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
    it("make a star with a point above and four sparks on each edge", () => {
        const star = directions("star", always(0.5))
        // Its corners are 1.1 and 0.45 from the middle in turns, 36 degrees apart.
        near([star[0], star[20]], [{ x: 0, y: -1.1, inner: false }, { x: 0, y: 0.45, inner: false }])
        near([star[4], star[8]].map(({ x, y }) => Math.hypot(x, y)), [0.45, 1.1])
        near(star[2].x, star[4].x / 2)
        assert.equal(star.length, 40)
    })
    it("are few for a palm, and for one that bursts again", () => {
        assert.deepEqual(["palm", "split", "small"].map((kind) => directions(kind, always(0)).length), [11, 9, 8])
        near(directions("palm", always(0)).map(({ x, y }) => Math.hypot(x, y)), Array(11).fill(0.8))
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
