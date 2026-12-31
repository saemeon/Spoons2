// Objects: the format that key caps, badges and the sign of the trial have in common.

"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const { flat, whole, changes, matrix, shaded } = require("../../RichChooser.spoon2/lib/layers/objects.js")
const { label, beside, button } = require("../../RichChooser.spoon2/lib/layers/elements.js")
const { compose } = require("../../RichChooser.spoon2/lib/layers/index.js")
const { resolve } = require("../../RichChooser.spoon2/lib/looks.js")
const { measure } = require("../../RichChooser.spoon2/lib/geometry.js")
const { sign, SHADOW } = require("../trial/sign.js")

const width = (text) => text.length * 10
const STYLE = { size: 10, height: 16, padding: 7, radius: 8, fill: "#111111", color: "#222222" }
const square = (more) => ({ w: 10, h: 10, layers: [{ box: { x: 0, y: 0, w: 10, h: 10 }, ...more }] })
const HOME = { x: 0, y: 0 }

/** The elements of one row that has a badge, in a look with some settings. */
function rowWith(badge, more = {}, w = 680) {
    const LABEL = { text: "label", size: "labelSize" }
    const look = resolve({ layers: ["rows"], width: w, row: { behind: [], slots: [{ lines: [[LABEL, { badge: "badge", gap: 6 }]] }] }, ...more }, "dark")
    const state = { text: "", rows: [{ label: "ab", badge }], selected: 0, scroll: 0, hovered: -1, footer: null, title: "", hint: "", chips: [] }
    return compose({ geometry: measure(state, look), state, look, width, image: () => null }, (_, run) => run()).elements
}

describe("an object", () => {
    it("is as wide as its text and padding, but not narrower than high", () => {
        assert.deepEqual([label("abc", STYLE, width).w, label("i", { ...STYLE, padding: 0 }, width).w], [44, 16])
    })
    it("is drawn at a place, each layer moved by it", () => {
        const [box, text] = flat(label("abc", STYLE, width), { x: 100, y: 50 })
        assert.deepEqual(box, { type: "rectangle", action: "fill", fillColor: "#111111", roundedRectRadii: 8, frame: { x: 100, y: 50, w: 44, h: 16 } })
        // A line of size 10 is 12 high, so there are 2 points above it.
        assert.deepEqual([text.text, text.frame, text.textAlignment], ["abc", { x: 100, y: 52, w: 44, h: 12 }, "center"])
    })
    it("can have a fill, an edge, both or none", () => {
        const [edge] = flat(square({ border: "#333333", borderWidth: 2 }), HOME)
        assert.deepEqual([edge.action, edge.strokeColor, edge.strokeWidth, edge.fillColor], ["stroke", "#333333", 2, undefined])
        assert.equal(flat(square({ border: "#333333", fill: "#444444" }), HOME)[0].action, "strokeAndFill")
        assert.equal(flat(square({}), HOME)[0].action, "skip")
    })
    it("moves outlines and the handles of their curves", () => {
        const curve = { x: 1, y: 2, c1x: 3, c1y: 4, c2x: 5, c2y: 6 }
        const [one] = flat({ w: 0, h: 0, layers: [{ outline: [[1, 2], curve], fill: "#111111" }] }, { x: 10, y: 20 })
        assert.deepEqual(one.coordinates, [{ x: 11, y: 22 }, { x: 11, y: 22, c1x: 13, c1y: 24, c2x: 15, c2y: 26 }])
    })
    it("stands beside others with a gap between them, and none at all has no size", () => {
        const both = beside([square({}), square({})], 3)
        assert.deepEqual([both.w, flat(both, HOME).map((one) => one.frame.x)], [23, [0, 13]])
        assert.deepEqual(beside([], 3), { w: 0, h: 0, layers: [] })
    })
    it("says what is wrong with a layer", () => {
        assert.throws(() => flat({ w: 1, h: 1, layers: [{ circle: 1 }] }, HOME), /needs one of: box, outline, text, image, object/)
    })
    it("can hold others, which hold others, and is drawn in the order of its layers", () => {
        const inner = { w: 0, h: 0, layers: [{ object: square({ fill: "#111111" }), x: 1, y: 2 }] }
        const outer = { w: 0, h: 0, layers: [{ object: inner, x: 10, y: 20 }, { box: { x: 0, y: 0, w: 5, h: 5 }, fill: "#222222" }] }
        assert.deepEqual(flat(outer, { x: 100, y: 200 }).map((one) => [one.fillColor, one.frame.x, one.frame.y]), [["#111111", 111, 222], ["#222222", 100, 200]])
        const at = matrix({ x: 5, y: 5, scale: 3 })
        assert.deepEqual(flat(outer, at).map((one) => [one.frame.x, one.transformation]), [[11, at], [0, at]])
        assert.equal(flat(shaded(outer, { color: "#000000", x: 1, y: 1 }), HOME).length, 4)
    })
})

describe("a button", () => {
    const KEYCAP = { size: 11, height: 18, padding: 5, radius: 4, gap: 3, fill: "#FFFFFF1C", color: "#F2F2F2" }
    const BUTTON = { size: 12.5, height: 32, padding: 6, gap: 6, radius: 6, fill: "#00000000", color: "#F2F2F2", keycap: KEYCAP }

    it("draws what the footer draws, from a label and key caps", () => {
        const look = resolve({ layers: ["footer"] }, "dark")
        for (const keys of [["⌘", "K"], []]) {
            const state = { text: "", rows: [], selected: 0, scroll: 0, hovered: -1, footer: { buttons: [{ id: 1, label: "More", keys }] }, title: "", hint: "", chips: [] }
            const [, area, ...rest] = compose({ geometry: measure(state, look), state, look, width, image: () => null }, (_, run) => run()).elements
            const thing = button("More", keys, BUTTON, width)
            const own = flat(thing, { x: area.frame.x, y: area.frame.y })
            assert.equal(thing.w, area.frame.w)
            assert.deepEqual(own, [area, ...rest])
        }
    })
    it("can have a look of its own, with key caps that have only an outline", () => {
        const [area, cap] = flat(button("Open", ["↩"], { ...BUTTON, border: "#333333", radius: 16, keycap: { ...KEYCAP, fill: null, border: "#444444" } }, width), HOME)
        assert.deepEqual([area.action, area.roundedRectRadii, cap.action], ["strokeAndFill", 16, "stroke"])
    })
})

describe("an object that moves", () => {
    it("has the same matrix on all its elements when flat, and on one element as a whole", () => {
        const at = matrix({ x: 30, y: 40, scale: 2, facing: -1 })
        assert.deepEqual(at, { m11: -2, m12: 0, m21: 0, m22: 2, tX: 30, tY: 40 })
        assert.deepEqual(flat(sign("no"), at).map((one) => one.transformation), [at, at, at])
        const one = whole(sign("no", { shadow: SHADOW }), "canvas", at)
        assert.deepEqual([one.type, one.canvas, one.transformation, one.withShadow, one.shadow.blurRadius], ["canvas", "canvas", at, true, 10])
        assert.equal("withShadow" in whole(sign("no"), "canvas", at), false)
    })
    it("can change its outline, and only that is given on", () => {
        const at = (phase) => flat(sign("no", { phase }), HOME)
        const found = changes(at(0), at(0.25))
        assert.deepEqual(found.map(([index, key]) => [index, key]), [[1, "coordinates"]])
        assert.equal(found[0][2].length, 22)
        assert.deepEqual(changes(at(0), at(0)), [])
    })
    it("can have a dark copy of its shapes below it, without its text", () => {
        const layers = flat(shaded(sign("no"), { color: "#000000", x: 5, y: 7 }), HOME)
        assert.deepEqual(layers.map((one) => one.fillColor ?? one.type), ["#000000", "#000000", "#8a6238", "#fffaf0", "text"])
        assert.deepEqual([layers[0].coordinates[0].x - layers[2].coordinates[0].x, layers[0].coordinates[0].y - layers[2].coordinates[0].y], [5, 7])
    })
})

describe("the format", () => {
    it("does not know the ready-made elements", () => {
        const code = fs.readFileSync(require.resolve("../../RichChooser.spoon2/lib/layers/objects.js"), "utf8")
        assert.deepEqual([...code.matchAll(/require\("(.+?)"\)/g)].map(([, file]) => file), ["./shapes.js"])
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
