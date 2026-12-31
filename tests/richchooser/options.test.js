"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { check } = require("../../RichChooser.spoon2/lib/options.js")
const { options } = require("../../RichChooser.spoon2/lib/demo.js")
const { createGuard } = require("../../RichChooser.spoon2/lib/drawing/report.js")

describe("options", () => {
    it("of the demo are sound", () => { check(options) })
    it("may be left undefined", () => { check({ hint: undefined, title: null }) })
    it("that are misspelt or of the wrong type throw", () => {
        assert.throws(() => check({ onpick() {} }), /no option "onpick"/)
        assert.throws(() => check({ hint: "x" }), /"hint" must be: function/)
        assert.throws(() => check({ scrollSpeed: 0 }), /"scrollSpeed" must be more than 0/)
        assert.throws(() => check({ actionsButton: { keys: ["K"] } }), /"keys" of "actionsButton"/)
        assert.throws(() => check({ actionsButton: { label: 5 } }), /"label" of "actionsButton"/)
        check({ actionsButton: { keys: [] } })
        assert.throws(() => check({ appearance: "black" }), /"light" or "dark"/)
    })
})

describe("a guard", () => {
    it("names the part, once, and gives the fallback", () => {
        const written = []
        const { guard, reset } = createGuard("RichChooser", (message) => written.push(message))
        const fail = () => { throw new Error("oh") }
        assert.equal(guard("rows", fail, 5), 5)
        guard("rows", fail)
        guard("hint", fail)
        assert.deepEqual(written, ["[RichChooser] rows: oh", "[RichChooser] hint: oh"])
        reset()
        guard("rows", fail)
        assert.equal(written.length, 3)
    })
})
