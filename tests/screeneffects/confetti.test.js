"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const confetti = require("../../ScreenEffects.spoon2/lib/effects/confetti.js")
const { changes } = require("../../ScreenEffects.spoon2/lib/timeline.js")
const { SIZE, always, near, after, inSight } = require("./help.js")
const { seeded } = require("./box.js")

const places = ({ element, steps }) => [element.transformation, ...steps.map(({ to }) => to.transformation)].map(({ tX, tY }) => [tX, tY])

describe("confetti", () => {
    it("is thrown up from the lower corners, in turns, and sinks with a sway", () => {
        const [left, right] = confetti(SIZE, always(0.5))
        near([places(left)[0], places(right)[0]], [[0, 580], [1000, 580]])
        // After a second it has flown 0.9698 of 325 across and of 467.5 up, and sunk for 0.7229 seconds
        // at 165 a second. The sway of 5.5 is at -0.3817 of it.
        const { tX, tY, m11, m22 } = left.steps[9].to.transformation
        assert.ok(Math.abs(tX - 313.15) < 0.01 && Math.abs(tY - 245.9) < 0.01, `${tX} ${tY}`)
        // Upside down, and nearly seen from its edge: the cosine of 4.75
        assert.ok(Math.abs(m11 + 1) < 1e-6 && Math.abs(m22 - 0.0376) < 1e-3, `${m11} ${m22}`)
        // The other one from the other side, with the same sway of 2.04 to the left
        assert.ok(Math.abs(places(right)[10][0] - (1000 - 315.19 - 2.04)) < 0.02, `${places(right)[10][0]}`)
    })
    it("falls steadily: it neither jumps to a side nor stops on its way", () => {
        for (const piece of confetti(SIZE, seeded(3))) {
            const late = places(piece).slice(20)
            for (let index = 2; index < late.length; index++) {
                const [before, last] = [late[index - 1][1] - late[index - 2][1], late[index][1] - late[index - 1][1]]
                assert.ok(Math.abs(last / before - 1) < 0.05, `${before} ${last}`)
                assert.ok(Math.abs(late[index][0] - late[index - 1][0]) < 5, "jumps")
            }
        }
    })
    it("goes on before the last blend is over, with few changes for all pieces", () => {
        const parts = confetti(SIZE, seeded(3))
        for (const { steps } of parts) steps.slice(1).forEach(({ at }, index) => assert.ok(at > steps[index].at && at < steps[index].at + steps[index].seconds))
        assert.ok(changes(parts).length <= 60, `${changes(parts).length}`)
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
