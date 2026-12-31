"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const confetti = require("../../ScreenEffects.spoon2/lib/effects/confetti.js")
const { changes } = require("../../ScreenEffects.spoon2/lib/timeline.js")
const { SIZE, always, near, after, inSight } = require("./help.js")
const { seeded } = require("./box.js")

const places = ({ element, steps }) => [element.transformation, ...steps.map(({ to }) => to.transformation)].map(({ tX, tY }) => [tX, tY])

describe("confetti", () => {
    it("flies from the lower corners up, in turns from the left and the right, and sinks to and fro", () => {
        const [left, right] = confetti(SIZE, always(0.5))
        // Up to 0.3 of the width from its side and 0.3 of the height, and 80 below the screen in five
        // swings of 86. To each side of its way it goes 18.
        near(places(left), [[0, 580], [318, 150], [282, 236], [318, 322], [282, 408], [318, 494], [282, 580]])
        near(places(right), [[1000, 580], [718, 150], [682, 236], [718, 322], [682, 408], [718, 494], [682, 580]])
    })
    it("drifts away little by little while it sinks", () => {
        const [piece] = confetti(SIZE, always(0.75))
        // From 425 by 25 to the right in five swings, and 18 to each side of its way
        near(places(piece).slice(1).map(([x]) => x), [443, 412, 453, 422, 463, 432])
    })
    it("turns over in each swing, and leans to the side to which it goes", () => {
        const [{ steps }] = confetti(SIZE, always(0.5))
        const [cos, sin] = [Math.cos(35 * Math.PI / 180), Math.sin(35 * Math.PI / 180)]
        const turned = steps.slice(0, 3).map(({ to: { transformation: { m11, m12, m21, m22 } } }) => [m11, m12, m21, m22])
        near(turned, [[cos, sin, -sin, cos], [cos, -sin, -sin, -cos], [cos, sin, -sin, cos]])
    })
    it("begins each swing where the last one ends, with few changes for all pieces", () => {
        const parts = confetti(SIZE, seeded(3))
        for (const { steps } of parts) near(steps.slice(1).map(({ at }) => at), steps.slice(0, -1).map(({ at, seconds }) => at + seconds))
        assert.ok(changes(parts).length <= 36, `${changes(parts).length}`)
    })
    it("has paper, dots, triangles, stars and streamers, and all colours from both sides", () => {
        const parts = confetti(SIZE, seeded(3))
        const shapes = parts.map(({ element: { type, coordinates, roundedRectRadii } }) => coordinates ? coordinates.length : `${type}${roundedRectRadii ? " round" : ""}`)
        // A streamer has seven points on each side, and the first one again.
        assert.deepEqual([...new Set(shapes)].map(String).sort(), ["10", "15", "3", "rectangle", "rectangle round"])
        for (const side of [0, 1]) assert.equal(new Set(parts.filter((_, index) => index % 2 === side).map(({ element }) => element.fillColor)).size, 6)
    })
    it("begins and ends out of sight", () => {
        for (const random of [always(0), always(0.5), always(0.999), seeded(1), seeded(2)]) {
            const parts = confetti(SIZE, random)
            assert.deepEqual(inSight(parts.map(({ element }) => element)), [])
            assert.deepEqual(inSight(after(parts)), [])
        }
    })
})
