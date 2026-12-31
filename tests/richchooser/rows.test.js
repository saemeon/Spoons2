"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { clean } = require("../../RichChooser.spoon2/lib/rows.js")

describe("rows", () => {
    const run = (rows) => { const reports = []; return { rows: clean(rows, (part, error) => reports.push(error)), reports } }

    it("hands a sound row on as the same object", () => {
        const row = { label: "a", mine: 1 }
        assert.equal(run([row]).rows[0], row)
    })
    it("makes a row of a text", () => { assert.deepEqual(run(["a"]).rows, [{ label: "a" }]) })
    it("leaves out what has no label, and says so once", () => {
        const { rows, reports } = run([null, { label: "a" }, {}, undefined, 7])
        assert.deepEqual(rows, [{ label: "a" }])
        assert.equal(reports.length, 1)
    })
    it("mends fields of the wrong type", () => {
        assert.deepEqual(run([{ label: 7, accessory: 1.5, keys: "⌘P", positions: 3 }]).rows, [{ label: "7", accessory: "1.5", keys: [], positions: [] }])
    })
    it("takes nothing for no rows, and reports what is no list", () => {
        assert.deepEqual(run(undefined), { rows: [], reports: [] })
        assert.deepEqual(run({ label: "a" }), { rows: [], reports: ["not a list"] })
    })
})
