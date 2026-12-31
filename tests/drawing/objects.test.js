// The shared core: the format of an object, its two ways of drawing, and the ready-made elements.

"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { flat, whole, changes, matrix } = require("../../drawing/objects.js")
const { framed, text, line, icon, keycap, FAINT, row, column } = require("../../drawing/elements.js")
const { sign, shaded, SHADOW } = require("../trial/sign.js")

const width = (text) => text.length * 10
const STYLE = { size: 10, height: 16, padding: 7, radius: 8, fill: "#111111", color: "#222222" }
const square = (more) => ({ w: 10, h: 10, layers: [{ box: { x: 0, y: 0, w: 10, h: 10 }, ...more }] })
const HOME = { x: 0, y: 0 }

describe("an object", () => {
    it("is as wide as its text and padding, but not narrower than high", () => {
        assert.deepEqual([keycap("abc", STYLE, width).w, keycap("i", { ...STYLE, padding: 0 }, width).w], [44, 16])
    })
    it("is drawn at a place, each layer moved by it", () => {
        const [box, text] = flat(keycap("abc", STYLE, width), { x: 100, y: 50 })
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
    it("says what is wrong with a layer", () => {
        assert.throws(() => flat({ w: 1, h: 1, layers: [{ circle: 1 }] }, HOME), /needs one of: box, outline, text, image, object/)
    })
    it("can hold others, which hold others, and is drawn in the order of its layers", () => {
        const inner = { w: 0, h: 0, layers: [{ object: square({ fill: "#111111" }), x: 1, y: 2 }] }
        const outer = { w: 0, h: 0, layers: [{ object: inner, x: 10, y: 20 }, { box: { x: 0, y: 0, w: 5, h: 5 }, fill: "#222222" }] }
        assert.deepEqual(flat(outer, { x: 100, y: 200 }).map((one) => [one.fillColor, one.frame.x, one.frame.y]), [["#111111", 111, 222], ["#222222", 100, 200]])
        const at = matrix({ x: 5, y: 5, scale: 3 })
        assert.deepEqual(flat(outer, at).map((one) => [one.frame.x, one.transformation]), [[11, at], [0, at]])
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

describe("the ready-made elements", () => {
    const SIZE = { w: 100, h: 30 }

    it("draw a box with an edge and a shadow, as a panel has", () => {
        const style = { fill: "#111111", radius: 9, border: "#222222", borderWidth: 1.5, shadow: { blur: 20, color: "#000000", x: 0, y: 7 } }
        assert.deepEqual(flat(framed(SIZE, style), { x: 5, y: 6 }), [{
            type: "rectangle", action: "strokeAndFill", frame: { x: 5, y: 6, w: 100, h: 30 }, roundedRectRadii: 9,
            fillColor: "#111111", strokeColor: "#222222", strokeWidth: 1.5,
            withShadow: true, shadow: { blurRadius: 20, color: "#000000", offset: { x: 0, y: 7 } },
        }])
        assert.equal("withShadow" in flat(framed(SIZE, { fill: "#111111" }), HOME)[0], false)
    })
    it("draw a line of text in the middle of its height, at the left unless told otherwise", () => {
        const [one] = flat(line("a\nb", SIZE, { size: 10, color: "#111111", font: { textWeight: "bold" } }), HOME)
        // 12 high in 30
        assert.deepEqual([one.text, one.frame, one.textAlignment, one.textWeight, one.textLineBreak], ["a b", { x: 0, y: 9, w: 100, h: 12 }, "left", "bold", "truncateTail"])
        assert.equal(flat(line("a", SIZE, { size: 10, color: "#111111", align: "right" }), HOME)[0].textAlignment, "right")
    })
    it("draw an icon, faintly when told", () => {
        assert.deepEqual([flat(icon("i", SIZE), HOME)[0].imageAlpha, flat(icon("i", SIZE, FAINT), HOME)[0].imageAlpha], [1, 0.4])
    })
    it("give a key cap a fixed width without measuring it", () => {
        const [box, text] = flat(keycap("K", { size: 15, w: 22, height: 26, color: "#222222", fill: "#111111" }), HOME)
        assert.deepEqual([box.frame, text.frame.w], [{ x: 0, y: 0, w: 22, h: 26 }, 22])
    })
    it("make a text as wide as it needs, with a point to spare, and as high as a line", () => {
        // 3 letters of 10, and 12 for a size of 10
        const thing = text("a\nb", { size: 10, color: "#111111", font: { textWeight: "bold" } }, width)
        assert.deepEqual([thing.w, thing.h], [31, 12])
        const [one] = flat(thing, HOME)
        assert.deepEqual([one.text, one.textAlignment, one.textWeight], ["a b", "left", "bold"])
    })
    it("give a text a fixed width without measuring it, as `line` does", () => {
        const style = { size: 10, color: "#111111", align: "right" }
        assert.deepEqual(text("a", { ...style, w: 100, height: 30 }), line("a", SIZE, style))
    })
    it("put a box around an object, with padding", () => {
        const thing = framed({ ...SIZE, layers: [{ box: { x: 0, y: 0, ...SIZE }, fill: "#222222" }] }, { fill: "#111111", padding: { x: 10, y: 4 } })
        assert.deepEqual([thing.w, thing.h], [120, 38])
        assert.deepEqual(flat(thing, HOME).map((one) => one.frame), [{ x: 0, y: 0, w: 120, h: 38 }, { x: 10, y: 4, w: 100, h: 30 }])
        assert.equal(framed({ w: 5, h: 5, layers: [] }, { padding: 3 }).w, 11)
    })
})

describe("a row and a column", () => {
    const thing = (w, h) => framed({ w, h }, { fill: "#111111" })
    const things = [thing(10, 20), thing(30, 10)]
    const places = (one) => flat(one, HOME).map(({ frame }) => [frame.x, frame.y])

    it("put things side by side, in the middle unless told otherwise", () => {
        const all = row(things, { gap: 5 })
        assert.deepEqual([all.w, all.h, places(all)], [45, 20, [[0, 0], [15, 5]]])
        assert.deepEqual(places(row(things, { align: "start" })), [[0, 0], [10, 0]])
        assert.deepEqual(places(row(things, { align: "end" })), [[0, 0], [10, 10]])
    })
    it("put things one below the other, at the left unless told otherwise", () => {
        const all = column(things, { gap: 5 })
        assert.deepEqual([all.w, all.h, places(all)], [30, 35, [[0, 0], [0, 25]]])
        assert.deepEqual(places(column(things, { align: "center" })), [[10, 0], [0, 20]])
        assert.deepEqual(places(column(things, { align: "end" })), [[20, 0], [0, 20]])
    })
    it("go into each other, and have no size without things", () => {
        assert.deepEqual(places(row([thing(10, 40), column(things)])), [[0, 0], [10, 5], [10, 25]])
        assert.deepEqual([row([], { gap: 5 }), column([], { gap: 5 })], [{ w: 0, h: 0, layers: [] }, { w: 0, h: 0, layers: [] }])
    })
})
