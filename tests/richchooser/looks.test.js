"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { resolve } = require("../../RichChooser.spoon2/lib/looks.js")

describe("looks", () => {
    it("extend each other, and take one set of colours or two", () => {
        const look = resolve({ extends: "vscode", rowHeight: 99, colors: { text: "#111111" } }, "dark", ["hint"])
        assert.deepEqual([look.rowHeight, look.width, look.colors.text, look.colors.selection, look.layers.at(-1)], [99, 600, "#111111", "#04395E", "hint"])
    })
    it("keep the other sizes of a key cap", () => {
        assert.deepEqual(resolve({ keycap: { size: 20 } }, "dark").keycap, { size: 20, height: 18, gap: 3 })
    })
    it("take names of your own", () => { assert.equal(resolve({ mine: 5 }, "dark").mine, 5) })
    it("name an unknown look, and one that extends itself", () => {
        assert.throws(() => resolve("nope", "dark"), /no look "nope"/)
        const look = {}
        look.extends = look
        assert.throws(() => resolve(look, "dark"), /extends itself/)
    })
    it("name what has the wrong type", () => {
        assert.throws(() => resolve({ rowHeight: "24" }, "dark"), /"rowHeight" of a look must be a number/)
        assert.throws(() => resolve({ width: NaN }, "dark"), /"width"/)
        assert.throws(() => resolve({ rowHeight: 0 }, "dark"), /"rowHeight"/)
        assert.throws(() => resolve({ keycap: { gap: "x" } }, "dark"), /"keycap.gap"/)
        assert.throws(() => resolve({ colors: { text: null } }, "dark"), /colour "text"/)
        assert.throws(() => resolve({ layers: "panel" }, "dark"), /"layers"/)
    })
})
