"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { createModel, rest } = require("../../RichChooser.spoon2/lib/model.js")
const { LOOK, ROWS } = require("./look.js")

const made = (rows = ROWS) => { const model = createModel(LOOK, { empty: "none" }); model.setRows(rows); return model }

describe("model", () => {
    it("highlights the first of new rows and scrolls to the top", () => {
        const model = made()
        model.highlight(3)
        assert.equal(model.state.scroll, 60)
        model.setRows([...ROWS])
        assert.deepEqual([model.state.selected, model.state.scroll], [0, 0])
    })
    it("keeps the highlighted row when it moved", () => {
        const model = made()
        model.highlight(1)
        model.setRows([{ label: "new", section: "one" }, ...ROWS], true)
        assert.deepEqual([model.state.selected, model.row.label], [2, "b"])
    })
    it("tells rows of the same label apart by their id", () => {
        const model = made([{ label: "x", id: 1 }, { label: "x", id: 2 }])
        model.highlight(1)
        model.setRows([{ label: "x", id: 3 }, { label: "x", id: 1 }, { label: "x", id: 2 }], true)
        assert.equal(model.row.id, 2)
    })
    it("stays near when the highlighted row is gone", () => {
        const model = made()
        model.highlight(3)
        model.setRows(ROWS.slice(0, 2), true)
        assert.equal(model.state.selected, 1)
        model.setRows([], true)
        assert.deepEqual([model.state.selected, model.row, model.state.scroll], [0, null, 0])
    })
    it("ignores a highlight outside the list", () => {
        const model = made()
        for (const index of [-1, 4, NaN, undefined]) assert.equal(model.highlight(index), false)
        assert.equal(model.state.selected, 0)
    })
    it("scrolls between the ends, and says when nothing moved", () => {
        const model = made()
        assert.equal(model.scrollBy(-10), false)
        assert.equal(model.scrollBy(25), true)
        assert.equal(model.state.scroll, 25)
        model.scrollBy(999)
        assert.equal(model.state.scroll, 60) // 160 less 100
        assert.equal(model.scrollBy(1), false)
        assert.equal(model.state.selected, 0)
    })
    it("shows the message of an empty list only after an answer", () => {
        const model = createModel(LOOK, { empty: "none" })
        assert.equal(model.places.message, null)
        model.setRows([])
        assert.equal(model.places.message?.h, 40)
    })
    it("ignores answers of the wrong type", () => {
        const model = made()
        model.setText("a")
        model.dress({ completion: 7, chips: "x", footer: "text" })
        assert.deepEqual([model.state.hint, model.state.chips, model.state.footer], ["", [], null])
    })
})

describe("the rest of a completion", () => {
    it("is what is not typed yet, whatever the capitals", () => {
        assert.equal(rest("sa", "Safari"), "fari")
        assert.equal(rest("sa", "Notes"), "")
        assert.equal(rest("", "Safari"), "")
        assert.equal(rest("sa", undefined), "")
    })
})
