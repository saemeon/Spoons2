"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { group } = require("../../ScreenEffects.spoon2/lib/actors/group.js")
const { KIND, seeded } = require("./box.js")
const { near, always } = require("./help.js")

// Twice as wide as high, so that the world is 1800 by 900.
const SCREEN = { w: 1000, h: 500 }
const other = { ...KIND, colors: ["#112233"] }
const places = (actors) => actors.flatMap(({ position: { x, y } }) => [x, y])

describe("a group that crosses the screen", () => {
    it("comes from the left, one behind the other, or as a mirror image from the right", () => {
        const rows = [{ kinds: [KIND], count: 3, first: 100, gap: 50, above: 20 }]
        const [left, right] = [0.4, 0.6].map((share) => group(SCREEN, always(share), rows))
        near(places(left), [-100, 880, -150, 880, -200, 880])
        near(places(right), [1900, 880, 1950, 880, 2000, 880])
        assert.deepEqual([left[0].sprite.facing, right[0].sprite.facing], [1, -1])
    })
    it("chooses between the least and the most, for the number, the start, the gaps and the height", () => {
        // A quarter of the way: 2 to 5 are four numbers, and the second of them is 3.
        const actors = group(SCREEN, always(0.25), [{ kinds: [KIND], count: [2, 5], first: [100, 200], gap: [40, 80], height: [0.2, 0.6] }])
        // 125 from the edge, 50 apart, and 0.3 of 900 down
        near(places(actors), [-125, 270, -175, 270, -225, 270])
        const counts = new Set(Array.from({ length: 60 }, (_, seed) => group(SCREEN, seeded(seed + 1), [{ kinds: [KIND], count: [2, 5] }]).length))
        assert.deepEqual([...counts].sort(), [2, 3, 4, 5])
    })
    it("takes the kinds in turn, or a new one for each, and has the rows in their order", () => {
        let made = 0
        const actors = group(SCREEN, seeded(3), [{ kinds: [KIND, other], count: 3 }, { kinds: () => (made++, KIND) , count: 2 }, { kinds: [other] }])
        assert.deepEqual(actors.map(({ sprite }) => sprite.look), [KIND, other, KIND, KIND, KIND, other])
        assert.equal(made, 2)
        assert.equal(new Set(actors.map(({ sprite }) => sprite.facing)).size, 1)
        // Without a start of their own, they begin 170 from the edge.
        assert.ok([0, 3, 5].every((index) => [-170, 1970].includes(actors[index].position.x)))
    })
})
