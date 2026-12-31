// The layers of a look, which RichChooser and KeyPanel put together with the same code.

"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { nameOf, layerOf, elementsOf } = require("../../drawing/layers.js")

describe("a layer", () => {
    const layers = { panel: () => [{ type: "rectangle" }], rows: () => [] }

    it("is named in a message by its name, or by its place", () => {
        function own() { return [] }
        assert.deepEqual([nameOf("panel", 0), nameOf(own, 1), nameOf(() => [], 2)], ['layer "panel"', 'layer 2 "own"', "layer 3"])
    })
    it("is found by its name, or is the function itself", () => {
        const own = () => []
        assert.deepEqual([layerOf("panel", layers), layerOf(own, layers)], [layers.panel, own])
        assert.throws(() => layerOf("nope", layers), /none of that name. There are: panel, rows/)
    })
    it("gives a list of elements, or throws", () => {
        assert.deepEqual(elementsOf(({ x }) => [{ x }], { x: 1 }), [{ x: 1 }])
        assert.throws(() => elementsOf(() => /** @type {any} */ (undefined), {}), /no list/)
        assert.throws(() => elementsOf(() => /** @type {any} */ ([null]), {}), /not an object/)
    })
})
