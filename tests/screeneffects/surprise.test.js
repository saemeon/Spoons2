"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { surprises } = require("../../ScreenEffects.spoon2/lib/surprise.js")
const { always } = require("./help.js")
const { seeded } = require("./box.js")

describe("a surprise", () => {
    it("is never the same twice in a row, and each name comes", () => {
        const next = surprises(["a", "b", "c"], seeded(1))
        const seen = Array.from({ length: 60 }, next)
        assert.ok(seen.slice(1).every((name, index) => name !== seen[index]))
        assert.deepEqual([...new Set(seen)].sort(), ["a", "b", "c"])
    })
    it("is the first of those that are left with 0", () => {
        const next = surprises(["a", "b", "c"], always(0))
        assert.deepEqual([next(), next(), next()], ["a", "b", "a"])
    })
})
