"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const snow = require("../../ScreenEffects.spoon2/lib/effects/snow.js")
const rain = require("../../ScreenEffects.spoon2/lib/effects/rain.js")
const emoji = require("../../ScreenEffects.spoon2/lib/effects/emoji.js")
const { SIZE, always, near, after, inSight, textOf } = require("./help.js")

describe("snow, rain and emoji", () => {
    it("start and end out of sight", () => {
        for (const [name, effect] of Object.entries({ snow, rain, emoji })) {
            for (const number of [0, 0.5, 0.999]) {
                const parts = effect(SIZE, always(number), "🎉")
                assert.ok(parts.length > 0)
                assert.deepEqual(inSight(parts.map(({ element }) => element)), [], `${name} starts in sight`)
                assert.deepEqual(inSight(after(parts)), [], `${name} ends in sight`)
            }
        }
    })
    it("lets a flake sink by the spread, the screen and both margins, and drift", () => {
        const [middle] = snow(SIZE, always(0.5))
        // from -120 - 600 / 2 by 500 + 600 + 240
        near([middle.element.frame, middle.steps[0].to.frame], [{ x: 550, y: -420, w: 8, h: 8 }, { x: 550, y: 920, w: 8, h: 8 }])
        const [left] = snow(SIZE, always(0))
        // to the left by 0.12 of the width
        near([left.element.frame, left.steps[0].to.frame], [{ x: 0, y: -120, w: 4, h: 4 }, { x: -120, y: 1220, w: 4, h: 4 }])
    })
    it("lets a drop fall along the slant", () => {
        const [first] = rain(SIZE, always(0))
        // 0.12 to the left for each point down: 120 * 0.12 = 14.4 and 95 * 0.12 = 11.4
        near(first.element.coordinates, [{ x: 14.4, y: -120 }, { x: 11.4, y: -95 }])
        // by 500 + 2000 + 240
        near(first.steps[0].to.coordinates, [{ x: -314.4, y: 2620 }, { x: -317.4, y: 2645 }])
    })
    it("takes the signs of a text whole, in turns, without the spaces", () => {
        const signs = emoji(SIZE, always(0.5), { text: "👩‍🚀 ❤️" }).map(({ element }) => textOf(element.thing))
        assert.deepEqual(signs.slice(0, 3), ["👩‍🚀", "❤️", "👩‍🚀"])
        assert.deepEqual(emoji(SIZE, always(0.5), { text: " " }), [])
    })
})
