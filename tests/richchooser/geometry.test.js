"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const geometry = require("../../RichChooser.spoon2/lib/geometry.js")
const { LOOK, ROWS } = require("./look.js")

const state = (more = {}) => ({ text: "", rows: ROWS, selected: 0, scroll: 0, hovered: -1, footer: {}, title: "T", empty: "none", ...more })

describe("geometry", () => {
    it("stacks header, field, list and footer, and cuts the list at its height", () => {
        const g = geometry.measure(state(), LOOK)
        assert.deepEqual([g.header, g.field, g.list, g.footer], [{ x: 10, y: 10, w: 200, h: 20 }, { x: 10, y: 30, w: 200, h: 50 }, { x: 10, y: 80, w: 200, h: 100 }, { x: 10, y: 180, w: 200, h: 25 }])
        // 5 + (15 + 30 + 30) + (15 + 30 + 30) + 5
        assert.equal(g.contentHeight, 160)
        assert.deepEqual(g.panel, { x: 10, y: 10, w: 200, h: 195 })
    })
    it("gives the rows in sight only, moved by the scroll position", () => {
        const g = geometry.measure(state({ scroll: 55 }), LOOK)
        // b begins at 50 and ends at 80, so its last 25 points are in sight
        assert.deepEqual(g.rows.map((one) => [one.index, one.frame.y]), [[1, 75], [2, 120], [3, 150]])
        // c begins at 95, so its first 5 points are in sight
        assert.equal(geometry.measure(state({ scroll: 0 }), LOOK).rows.length, 3)
    })
    it("puts the menu above the footer at the right, and never over the field", () => {
        const look = { ...LOOK, menu: { ...LOOK.menu, width: 80, place: "corner", shift: { x: 0, y: 0 } } }
        const g = geometry.measure(state(), look)
        // The panel ends at 210, the footer begins at 180, the inset is 4
        assert.deepEqual(geometry.placeMenu(g, look, 60), { x: 126, y: 116 })
        assert.deepEqual(geometry.placeMenu(g, look, 99), { x: 126, y: 84 })
        assert.deepEqual(geometry.measure({ ...state(), origin: { x: 126, y: 116 } }, look).header, { x: 126, y: 116, w: 200, h: 20 })
    })
    describe("the place of the menu", () => {
        // The canvas is 260 wide and 255 high with this margin, and the panel begins at 30.
        const LARGE = { ...LOOK, margin: 30 }
        const at = (menu, more = {}, height = 40) => {
            const look = { ...LARGE, menu: { ...LARGE.menu, width: 80, shadow: 5, shadowDrop: 2, place: "corner", shift: { x: 0, y: 0 }, ...menu } }
            return geometry.placeMenu(geometry.measure(state(more), look), look, height)
        }
        it("is moved by its shift, over the edge of the panel", () => {
            assert.deepEqual(at({}), { x: 146, y: 156 })
            assert.deepEqual(at({ shift: { x: 16, y: 10 } }), { x: 162, y: 166 })
            assert.deepEqual(at({ shift: { x: -20, y: -30 } }), { x: 126, y: 126 })
        })
        it("goes no further than the canvas has room for it and its shadow", () => {
            assert.equal(at({ shift: { x: 0, y: 500 } }).y, 255 - 7 - 40)
            assert.deepEqual(at({ shift: { x: -500, y: -500 } }), { x: 5, y: 5 })
        })
        it("has as much room at the right as it needs, and the panel stays where it is", () => {
            // The panel ends at 230 and the menu at 226, so 100 to the right it ends at 326, and its shadow at 333.
            const look = { ...LARGE, menu: { ...LARGE.menu, width: 80, shadow: 5, shadowDrop: 2, place: "corner", shift: { x: 100, y: 0 } } }
            assert.equal(at({ shift: { x: 100, y: 0 } }).x, 246)
            const screen = { x: 0, y: 0, w: 1000, h: 800 }
            assert.deepEqual([geometry.placeOn(look, screen).w, geometry.placeOn(look, screen).x], [333, 370])
        })
        it("ends at the edge of a small screen", () => {
            // A panel of 200 in 260 has 30 at each side, and the inset is 4.
            const look = { ...LARGE, menu: { ...LARGE.menu, shift: { x: 100, y: 0 } } }
            assert.equal(geometry.fit(look, { x: 0, y: 0, w: 260, h: 800 }).menu.shift.x, 34)
            assert.equal(geometry.fit(look, { x: 0, y: 0, w: 1000, h: 800 }).menu.shift.x, 100)
        })
        it("can be level with the highlighted row, but not lower than the corner", () => {
            const rows = geometry.measure(state(), LARGE).rows
            assert.equal(at({ place: "row" }).y, rows[0].frame.y)
            assert.equal(at({ place: "row" }, { selected: 2 }).y, 156)
            // The highlighted row is scrolled away.
            assert.equal(at({ place: "row" }, { selected: 0, scroll: 55 }).y, 156)
        })
    })
    it("keeps the menu inside the canvas", () => {
        const look = geometry.fit({ ...LOOK, width: 200, menu: { ...LOOK.menu, width: 500, listHeight: 500 } }, { x: 0, y: 0, w: 1000, h: 800 })
        assert.deepEqual([look.menu.width, look.menu.listHeight], [192, 92])
    })
    it("begins as far down as the look says", () => {
        assert.equal(geometry.placeOn({ ...LOOK, top: 0.5 }, { x: 0, y: 1000, w: 1000, h: 500 }).y, 1240)
    })
    it("does not scroll past the ends", () => {
        assert.equal(geometry.measure(state({ scroll: 999 }), LOOK).scroll, 60)
        assert.equal(geometry.measure(state({ scroll: -5 }), LOOK).scroll, 0)
        assert.equal(geometry.measure(state({ rows: ROWS.slice(0, 1), scroll: 40 }), LOOK).scroll, 0)
    })
    it("brings a row in sight, with the heading above the first of a section", () => {
        assert.equal(geometry.reveal(state({ selected: 3 }), LOOK), 60)
        assert.equal(geometry.reveal(state({ selected: 0, scroll: 60 }), LOOK), 0)
        // c's heading begins at 80, less the padding of 5; it is in sight at 60 already
        assert.equal(geometry.reveal(state({ selected: 2, scroll: 60 }), LOOK), 60)
        assert.equal(geometry.reveal(state({ selected: 1, scroll: 60 }), LOOK), 45)
    })
    it("never needs more than the size of the canvas", () => {
        const { h } = geometry.canvasSize(LOOK)
        assert.equal(h, 20 + 50 + 100 + 25 + 20)
        const { panel } = geometry.measure(state(), LOOK)
        assert.ok(panel.y + panel.h + LOOK.margin <= h)
    })
    it("shows a message in place of an empty list", () => {
        const g = geometry.measure(state({ rows: [] }), LOOK)
        assert.equal(g.message?.h, 40)
        assert.equal(g.list.h, 0)
    })
    it("finds a button before a row, and no row under the footer", () => {
        const g = geometry.measure(state(), LOOK)
        assert.deepEqual(geometry.at(g, [], 50, 101), { row: 0 })
        assert.deepEqual(geometry.at(g, [{ id: "x", frame: { x: 40, y: 90, w: 20, h: 20 } }], 50, 101), { button: "x" })
        assert.deepEqual(geometry.at(g, [], 50, 185), {})
    })
    it("lets a footer float over the end of the list, with room behind the last row", () => {
        const look = { ...LOOK, footer: { ...LOOK.footer, floating: true } }
        const g = geometry.measure(state(), look)
        // The panel ends with the list at 180; the footer is 25 high, 4 above that and 4 from the sides
        assert.deepEqual([g.panel.h, g.footer], [170, { x: 14, y: 151, w: 192, h: 25 }])
        assert.deepEqual(geometry.measure(state(), { ...look, footer: { ...look.footer, width: 100 } }).footer, { x: 60, y: 151, w: 100, h: 25 })
        // 160 and the room of 29; the last row ends at 155 and has 5 and 29 below it
        assert.equal(g.contentHeight, 189)
        assert.equal(geometry.reveal(state({ selected: 3 }), look), 89)
        // b is from 130 to 160
        assert.deepEqual([geometry.at(g, [], 50, 145), geometry.at(g, [], 50, 155)], [{ row: 1 }, {}])
        assert.equal(geometry.measure(state({ rows: [] }), look).message?.h, 69)
    })
    it("has a header when one of its marks has something to draw", () => {
        const look = { ...LOOK, header: { slots: [{ lines: [[{ text: "title", size: 10 }]] }] } }
        assert.equal(geometry.measure(state({ title: "", logo: "x" }), LOOK).header?.h, 20)
        assert.equal(geometry.measure(state({ title: "", logo: "x" }), look).header, null)
        assert.equal(geometry.measure(state({ title: "T", logo: "x" }), look).header?.h, 20)
    })
    it("cuts the look down to a small screen, and leaves it on a large one", () => {
        const large = geometry.fit(LOOK, { x: 0, y: 0, w: 1000, h: 800 })
        assert.deepEqual([large.width, large.listHeight], [200, 100])
        // 80 % of 220 is 176, less 20 + 50 + 25 and 4: 77. The width loses 4 on each side.
        const small = geometry.fit(LOOK, { x: 0, y: 0, w: 150, h: 220 })
        assert.deepEqual([small.width, small.listHeight], [142, 77])
        // Never less than one row and its padding
        assert.equal(geometry.fit(LOOK, { x: 0, y: 0, w: 150, h: 50 }).listHeight, 40)
    })
    it("puts the panel in the middle of its screen, a fifth down", () => {
        const at = geometry.placeOn(LOOK, { x: 100, y: 1000, w: 1000, h: 500 })
        // The panel is 200 wide, and the canvas begins 10 before it.
        assert.deepEqual([at.x, at.y], [100 + 390, 1000 + 100 - 10])
    })
})
