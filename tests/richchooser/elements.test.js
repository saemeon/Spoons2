// Objects in a RichChooser: buttons, things side by side, and badges in a row.

"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { flat } = require("../../RichChooser.spoon2/lib/drawing/objects.js")
const { beside, button } = require("../../RichChooser.spoon2/lib/layers/composed.js")
const { compose } = require("../../RichChooser.spoon2/lib/layers/index.js")
const { resolve } = require("../../RichChooser.spoon2/lib/looks.js")
const { measure } = require("../../RichChooser.spoon2/lib/geometry.js")

const width = (text) => text.length * 10
const HOME = { x: 0, y: 0 }
const square = { w: 10, h: 10, layers: [{ box: { x: 0, y: 0, w: 10, h: 10 }, fill: "#111111" }] }

/** The elements of one row that has a badge, in a look with some settings. */
function rowWith(badge, more = {}, w = 680) {
    const LABEL = { text: "label", size: "labelSize" }
    const look = resolve({ layers: ["rows"], width: w, row: { behind: [], slots: [{ lines: [[LABEL, { badge: "badge", gap: 6 }]] }] }, ...more }, "dark")
    const state = { text: "", rows: [{ label: "ab", badge }], selected: 0, scroll: 0, hovered: -1, footer: null, title: "", hint: "", chips: [] }
    return compose({ geometry: measure(state, look), state, look, width, image: () => null }, (_, run) => run()).elements
}

describe("objects side by side", () => {
    it("have a gap between them, and none at all has no size", () => {
        const both = beside([square, square], 3)
        assert.deepEqual([both.w, flat(both, HOME).map((one) => one.frame.x)], [23, [0, 13]])
        assert.deepEqual(beside([], 3), { w: 0, h: 0, layers: [] })
    })
})

describe("a button", () => {
    const KEYCAP = { size: 11, height: 18, padding: 5, radius: 4, gap: 3, fill: "#FFFFFF1C", color: "#F2F2F2" }
    const BUTTON = { size: 12.5, height: 32, padding: 6, gap: 6, radius: 6, fill: "#00000000", color: "#F2F2F2", keycap: KEYCAP }

    it("is a text and key caps in a box, as wide as they are", () => {
        // 6, a text of 40 and 1 to spare, 6, two caps of 20 with a gap of 3, 6
        const thing = button("More", ["a", "b"], BUTTON, width)
        const [area, text, first, , second] = flat(thing, HOME)
        assert.deepEqual([thing.w, area.frame.w, first.frame.x, second.frame.x, text.frame.x], [102, 102, 53, 76, 6])
        assert.equal(first.frame.y, 7)
        assert.equal(button("More", [], BUTTON, width).w, 53)
    })
    it("can have a look of its own, with key caps that have only an outline", () => {
        const [area, , cap] = flat(button("Open", ["↩"], { ...BUTTON, border: "#333333", radius: 16, keycap: { ...KEYCAP, fill: null, border: "#444444" } }, width), HOME)
        assert.deepEqual([area.action, area.roundedRectRadii, cap.action], ["strokeAndFill", 16, "stroke"])
    })
})

describe("a badge in a row", () => {
    it("stands behind the label, in the middle of the row, with the settings of the look", () => {
        const [, box, text] = rowWith("Pro", { badge: { border: "dim", fill: null } }).filter((one) => one.type !== "resetClip" && one.action !== "clip")
        const [name] = rowWith("Pro").filter((one) => one.type === "text")
        // The label is 20 wide, then the gap of 6; the badge is 30 and twice 7.
        assert.deepEqual([box.frame.x - name.frame.x, box.frame.w, box.frame.h], [26, 44, 16])
        assert.equal(box.frame.y + 8, name.frame.y + name.frame.h / 2)
        assert.deepEqual([box.action, box.strokeColor, text.textColor], ["stroke", resolve({}, "dark").colors.dim, resolve({}, "dark").colors.accent])
    })
    it("is left out when it is empty or does not fit", () => {
        const texts = (elements) => elements.filter((one) => one.type === "text").map((one) => one.text)
        assert.deepEqual(texts(rowWith(undefined)), ["ab"])
        assert.deepEqual(texts(rowWith("a badge that is too long", {}, 200)), ["ab"])
    })
    it("needs settings that make sense", () => {
        assert.throws(() => resolve({ badge: { padding: -1 } }, "dark"), /"badge.padding"/)
        assert.throws(() => resolve({ badge: { fill: 3 } }, "dark"), /"badge.fill".*or null/)
        assert.throws(() => resolve({ keycap: { color: null } }, "dark"), /"keycap.color"/)
    })
})
