"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const thunder = require("../../ScreenEffects.spoon2/lib/effects/thunder.js")
const { duration } = require("../../ScreenEffects.spoon2/lib/timeline.js")
const { SIZE, always, near, after, inSight } = require("./help.js")

describe("thunder", () => {
    it("lights the whole screen three times, more than a second apart, as fast flashing can harm", () => {
        const covers = thunder(SIZE, always(0.5)).filter(({ element }) => element.type === "rectangle" && element.fillColor.hex === "#cfdcff")
        const times = covers.flatMap(({ steps }) => steps.filter(({ to }) => to.fillColor.alpha > 0).map(({ at }) => at))
        assert.deepEqual(times, [0.9, 2.3, 4])
    })
    it("strikes from the clouds to the ground, bent to both sides equally when `random` is in the middle", () => {
        // The core of a trunk is the only white line. Without a bend it is straight.
        const cores = thunder(SIZE, always(0.5)).filter(({ element }) => element.strokeColor?.hex === "#ffffff").map(({ element }) => element.coordinates)
        // 6 times halved: 64 pieces
        assert.deepEqual(cores.map(({ length }) => length), [65, 65, 65])
        near(cores.map((points) => [points[0], points[64]]), [
            [{ x: 210, y: 20 }, { x: 210, y: 300 }],
            [{ x: 520, y: 20 }, { x: 520, y: 500 }],
            [{ x: 790, y: 20 }, { x: 790, y: 460 }],
        ])
    })
    it("bends a line in its middle by a share of its length", () => {
        const [first] = thunder(SIZE, always(1)).filter(({ element }) => element.strokeColor?.hex === "#ffffff")
        // From (300, 20) to (400, 300): the middle is (350, 160), moved by 0.2 of (280, -100)
        near(first.element.coordinates[32], { x: 406, y: 140 })
    })
    it("ends after 6.2 seconds with nothing left to see", () => {
        for (const number of [0, 0.5, 0.999]) {
            const parts = thunder(SIZE, always(number))
            near(duration(parts), 6.2)
            assert.deepEqual(inSight(after(parts)), [])
        }
    })
})
