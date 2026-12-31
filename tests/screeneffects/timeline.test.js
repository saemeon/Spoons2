"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { changes, duration, act } = require("../../ScreenEffects.spoon2/lib/timeline.js")

const part = (...steps) => ({ element: {}, steps })

describe("timeline", () => {
    it("gathers the steps of all parts that run together, in the order in which they start", () => {
        const parts = [
            part({ at: 2, seconds: 1, to: { a: 1 } }, { at: 0, seconds: 1, to: { a: 2 } }),
            part({ at: 2, seconds: 1, to: { a: 3 } }),
        ]
        const found = changes(parts)
        assert.deepEqual(found.map(({ at, attributes }) => [at, [...attributes]]), [[0, [[0, { a: 2 }]]], [2, [[0, { a: 1 }], [1, { a: 3 }]]]])
    })
    it("keeps steps apart that differ in their length or curve", () => {
        const found = changes([part({ at: 0, seconds: 1, to: { a: 1 } }, { at: 0, seconds: 2, to: { b: 1 } }, { at: 0, seconds: 1, curve: "linear", to: { c: 1 } })])
        assert.deepEqual(found.map(({ seconds, curve }) => [seconds, curve]), [[1, "easeInOut"], [2, "easeInOut"], [1, "linear"]])
    })
    it("puts the attributes of one part together when its steps run together", () => {
        const [change] = changes([part({ at: 0, seconds: 1, to: { a: 1 } }, { at: 0, seconds: 1, to: { b: 2 } })])
        assert.deepEqual([...change.attributes], [[0, { a: 1, b: 2 }]])
    })
    it("lasts until the last step is over, which need not be the one that starts last", () => {
        assert.equal(duration([part({ at: 0, seconds: 5, to: {} }), part({ at: 3, seconds: 1, to: {} })]), 5)
        assert.equal(duration([]), 0)
    })
    it("gives as an act what begins by now, and says when to ask again", () => {
        const { elements, next } = act([
            { element: { type: "oval" }, steps: [{ at: 0, seconds: 1, to: { a: 1 } }, { at: 2, seconds: 1, to: { a: 2 } }] },
        ])
        const values = ({ changes: due }) => due.map(({ attributes }) => attributes.get(0).a)
        assert.deepEqual(elements, [{ type: "oval" }])
        const first = next(0)
        assert.deepEqual([values(first), first.again], [[1], 2])
        // Asked too early, it has nothing yet.
        const early = next(1.9)
        assert.deepEqual([values(early), early.again], [[], 2])
        // The last change takes until 3, and the canvas stays 0.1 longer.
        const last = next(2.01)
        assert.deepEqual([values(last), last.again], [[2], 3.1])
        assert.equal(next(3.1).again, null)
    })
})
