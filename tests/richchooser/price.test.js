// The panels that `npm run price` measures: each draws what its name says, or its price is wrong.

"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const geometry = require("../../RichChooser.spoon2/lib/geometry.js")
const { compose } = require("../../RichChooser.spoon2/lib/layers/index.js")
const { resolve } = require("../../RichChooser.spoon2/lib/looks.js")
const { variants, stateOf } = require("../price/variants.js")

const drawn = (variant) => {
    const look = resolve(variant.look, "dark")
    const state = stateOf(variant)
    return compose({ geometry: geometry.measure(state, look), state, look, width: (text) => text.length * 7, image: () => "image" }, (_, run) => run()).elements
}
const count = (name) => drawn(variants.find((one) => one.name === name)).length

describe("the panels that are measured", () => {
    it("begin with a panel, a highlight and one text for each row", () => {
        // 400 has room for ten rows of 40 and a part of one; two elements cut the list off
        assert.equal(count("small"), 1 + 1 + 10 + 2)
    })
    it("add what their name says", () => {
        const more = (name) => count(name) - count("small")
        assert.deepEqual([more("header: logo and title"), more("a placeholder"), more("a divider"), more("a scroll bar"), more("layers with nothing in them")], [2, 1, 1, 1, 0])
        assert.deepEqual([more("rows: an app icon"), more("rows: a description"), more("rows: 2 key caps"), more("rows: a badge")], [10, 10, 40, 20])
    })
})
