// The grid: rows as tiles side by side, and the arrow keys in it.

"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const geometry = require("../../RichChooser.spoon2/lib/geometry.js")
const { createModel } = require("../../RichChooser.spoon2/lib/model.js")
const { compose } = require("../../RichChooser.spoon2/lib/layers/index.js")
const { resolve, overOf } = require("../../RichChooser.spoon2/lib/looks.js")
const { layouts } = require("../../RichChooser.spoon2/lib/layouts.js")
const spoon = require("../../RichChooser.spoon2/init.js")
const { install } = require("./fake-hs.js")
const { LOOK, ROWS } = require("./look.js")

// The list is 192 wide, from 14 on, so a tile is 64 wide. The list begins at 80, with a padding of 5, and is 100 high.
const GRID = { ...LOOK, columns: 3 }
/**
 * A heading, then a b c, d e, a heading, f g, the message m in a line of its own, and h.
 * @type {any[]}
 */
const TILES = [
    ..."abcde".split("").map((label) => ({ label, section: "one" })), { label: "f", section: "two" }, { label: "g", section: "two" },
    { label: "m", section: "two", enabled: false }, { label: "h", section: "two" },
]
const state = (more = {}) => ({ text: "", rows: TILES, selected: 0, scroll: 0, hovered: -1, footer: {}, title: "T", empty: "none", ...more })

describe("the places in a grid", () => {
    it("are side by side, with a new line for a section and a whole line for a row that cannot be picked", () => {
        const { rows, headings, contentHeight } = geometry.measure(state(), { ...GRID, listHeight: 500 })
        assert.deepEqual(rows.map(({ frame: { x, y, w } }) => [x, y, w]), [
            [14, 100, 64], [78, 100, 64], [142, 100, 64], [14, 130, 64], [78, 130, 64],
            [14, 175, 64], [78, 175, 64], [14, 205, 192], [14, 235, 64],
        ])
        assert.deepEqual(headings.map(({ text, frame }) => [text, frame.x, frame.y, frame.w]), [["one", 14, 85, 192], ["two", 14, 160, 192]])
        assert.equal(contentHeight, 190)
        assert.deepEqual(rows.filter(({ starts }) => starts).map(({ index }) => index), [0, 5])
    })
    it("begin and end on whole points, without a gap", () => {
        // 192 in 5 is 38.4
        const { rows } = geometry.measure(state({ rows: TILES.slice(0, 5) }), { ...GRID, columns: 5 })
        assert.deepEqual(rows.map(({ frame }) => [frame.x - 14, frame.w]), [[0, 38], [38, 39], [77, 38], [115, 39], [154, 38]])
    })
    it("are found by the mouse", () => {
        const g = geometry.measure(state(), GRID)
        const at = (x, y) => geometry.at(g, [], x, y).row
        assert.deepEqual([at(77, 101), at(78, 101), at(205, 129), at(206, 129)], [0, 1, 2, undefined])
        // The place behind e, and a heading
        assert.deepEqual([at(150, 140), at(50, 90)], [undefined, undefined])
        const scrolled = geometry.measure(state({ scroll: 90 }), GRID)
        // The message is from 115 to 145 now.
        assert.equal(geometry.at(scrolled, [], 200, 120).row, 7)
    })
    it("come in sight by the line, with the heading above each tile of a first line", () => {
        // The line of f and g ends at 125, and 5 of padding
        assert.equal(geometry.reveal(state({ selected: 6 }), GRID), 30)
        // The heading begins at 80, less 5
        assert.equal(geometry.reveal(state({ selected: 6, scroll: 90 }), GRID), 75)
        assert.equal(geometry.reveal(state({ selected: 2, scroll: 90 }), GRID), 0)
    })
})

describe("the arrow keys in a grid", () => {
    const all = geometry.stack(TILES, GRID)
    const go = (from, arrow, wrap) => TILES[geometry.step(all, TILES.findIndex(({ label }) => label === from), arrow, wrap)].label
    const path = (pairs, arrow, wrap) => pairs.split(" ").map((pair) => `${pair[0]}${go(pair[0], arrow, wrap)}`).join(" ")

    it("go down and up by a line, to its last tile when it is shorter, and across headings", () => {
        const down = "ad be ce df eg fm gm mh hh"
        assert.equal(path(down, "down"), down)
        const up = "hm mf fd ge da eb aa bb cc"
        assert.equal(path(up, "up"), up)
    })
    it("go left and right by one tile, also to another line, and stay at the ends", () => {
        const right = "ab cd ef gm mh hh"
        assert.equal(path(right, "right"), right)
        const left = "hm fe dc ba aa"
        assert.equal(path(left, "left"), left)
    })
    it("go on at the other end with wrap", () => {
        assert.deepEqual([go("h", "down", true), go("b", "up", true), go("h", "right", true), go("a", "left", true)], ["a", "h", "a", "h"])
    })
    it("go by one row in a list", () => {
        const list = geometry.stack(ROWS, LOOK)
        assert.deepEqual([0, 3].map((index) => [geometry.step(list, index, "up"), geometry.step(list, index, "down")]), [[0, 1], [2, 3]])
        assert.deepEqual([geometry.step(list, 0, "up", true), geometry.step(list, 3, "down", true)], [3, 0])
    })
    it("do nothing without rows", () => { assert.equal(geometry.step(geometry.stack([], GRID), 0, "down", true), 0) })
    it("have a page of lines", () => {
        // 100 has room for 3 lines, so a page is 2.
        const model = createModel(GRID)
        model.setRows(TILES)
        model.highlight(1)
        assert.equal(TILES[model.page(1)].label, "g")
        model.highlight(8)
        assert.deepEqual([model.page(1), TILES[model.page(-1)].label], [8, "f"])
    })
})

describe("the layout grid", () => {
    const grid = resolve({ layout: "grid" }, "dark")
    function draw(rows, look = grid, more = {}) {
        const model = createModel(look)
        model.setRows(rows)
        const guard = (_, run) => run()
        return compose({ geometry: model.places, state: { ...model.state, ...more }, look, width: (text) => text.length * 10, image: () => "image" }, guard).elements
    }
    const texts = (elements) => elements.filter(({ type }) => type === "text")

    it("has the icon above the label, both in the middle of the tile, and no description", () => {
        const elements = draw([{ label: "abcd", icon: {}, description: "more" }])
        const image = elements.find(({ type }) => type === "image")
        // A tile is a sixth of 664, rounded: 111 from 56 on. Its middle is 111.5.
        assert.deepEqual([image.frame.w, image.frame.x], [64, 80])
        const [label, ...others] = texts(elements)
        assert.deepEqual([label.text, label.frame.x, others], ["abcd", 92, []])
        assert.ok(label.frame.y >= image.frame.y + image.frame.h)
    })
    it("cuts a long label inside its tile, and leaves a message whole", () => {
        const long = "a label that is too long"
        const [label] = texts(draw([{ label: long }]))
        assert.deepEqual([label.frame.x, label.frame.w, label.textLineBreak], [62, 99, "truncateTail"])
        const [message] = texts(draw([{ label: long, enabled: false }]))
        assert.ok(message.frame.w >= long.length * 10)
    })
    it("draws the matched letters in their colour", () => {
        assert.deepEqual(texts(draw([{ label: "x" }, { label: "abc", positions: [1] }])).slice(1).map(({ text, textColor }) => [text, textColor === grid.colors.match]), [["a", false], ["b", true], ["c", false]])
    })
    it("has a check mark in the corner of a picked tile, and no other layout has", () => {
        const rows = [{ label: "x" }, { label: "y", picked: true }]
        const marks = texts(draw(rows)).filter(({ text }) => text === "✓")
        // y is from 167 to 277; the mark is 24 wide and 4 from the edge.
        assert.deepEqual(marks.map(({ frame }) => [frame.x, frame.w]), [[249, 24]])
        for (const name of Object.keys(layouts).filter((one) => one !== "grid")) {
            const look = resolve({ layout: name }, "dark")
            assert.deepEqual(draw(rows, look), draw([{ label: "x" }, { label: "y" }], look), name)
        }
    })
    it("leaves the menu and a chooser over it as lists, and so are all other layouts", () => {
        const look = resolve({ layout: { extends: "grid", columns: 4 } }, "dark")
        assert.deepEqual([look.columns, look.menu.columns, overOf(look).columns], [4, 1, 1])
        for (const name of Object.keys(layouts)) assert.equal(resolve({ layout: name }, "dark").columns, name === "grid" ? 6 : 1)
    })
    it("needs a whole number of columns", () => {
        for (const columns of [0, 2.5, "3", -1]) assert.throws(() => resolve({ layout: { columns } }, "dark"), /"columns"/)
    })
})

describe("a chooser with a grid", () => {
    /** @type {ReturnType<typeof install>} */
    let world
    beforeEach(() => { world = install() })
    afterEach(() => { spoon.shutdown(); world.remove() })
    const ARROWS = ["up", "down", "left", "right"]
    const taken = () => ARROWS.filter((name) => world.keys[name])
    const many = (count) => Array.from({ length: count }, (_, index) => ({ label: `row ${index}` }))
    const options = { layout: { extends: "grid", columns: 3 }, rows: many(8) }

    it("moves by its arrow keys, tells it, and picks that tile", () => {
        const told = []
        const chooser = spoon.create({ ...options, onHighlight: (row) => told.push(row.label), onPick: (row) => told.push(`picked ${row.label}`) }).show()
        for (const arrow of ["down", "right", "right", "down", "left", "up"]) world.keys[arrow].pressed()
        assert.deepEqual(told, ["row 0", "row 3", "row 4", "row 5", "row 7", "row 6", "row 3"])
        assert.equal(chooser.selected.label, "row 3")
        world.native.press("return")
        assert.equal(told.at(-1), "picked row 3")
        assert.deepEqual(world.taken, [0, 0, 0])
    })
    it("picks the tile that is clicked", () => {
        const picked = []
        spoon.create({ ...options, onPick: (row) => picked.push(row.label) }).show()
        // The list begins at 48 + 54, after the padding of 6, and a tile is 221 wide from 56 on.
        world.click(56 + 221 + 5, 102 + 6 + 112 + 5)
        assert.deepEqual(picked, ["row 4"])
    })
    it("draw the icon of an app from a large copy, which a list with its small icons does not need", () => {
        const copied = (layout) => {
            spoon.create({ layout, rows: [{ label: "a", icon: { app: "an.app" } }] }).show()
            return world.canvas.elements.find(({ type }) => type === "image").image.copied
        }
        assert.deepEqual(["grid", "large"].map(copied), [true, undefined])
    })
    it("gives the arrow keys back while a letter is unfinished, in the menu, and with nothing to go to", () => {
        const chooser = spoon.create({ ...options, rows: (text) => text ? many(1) : many(8), actions: () => ["x", "y"] }).show()
        assert.deepEqual(taken(), ARROWS)
        world.compose("´")
        assert.deepEqual(taken(), [])
        world.compose("")
        assert.deepEqual(taken(), ARROWS)
        world.keys["cmd+k"].pressed()
        assert.deepEqual(taken(), [])
        world.native.press("down")
        world.keys.escape.pressed()
        assert.deepEqual([taken(), chooser.selected.label], [ARROWS, "row 0"])
        world.native.type("a")
        assert.deepEqual(taken(), [])
    })
    it("has a list over it, and the arrow keys are free there", () => {
        const below = spoon.create(options).show()
        spoon.create({ over: below, layout: options.layout, rows: many(3) }).show()
        assert.deepEqual(taken(), [])
        world.native.press("down")
        assert.equal(world.native.selectedRow, 1)
    })
    it("still works with the arrow keys of the field when it may not take any", () => {
        world.remove()
        world = install({ permission: false })
        const chooser = spoon.create(options).show()
        world.native.press("down")
        assert.equal(chooser.selected.label, "row 1")
    })
})
