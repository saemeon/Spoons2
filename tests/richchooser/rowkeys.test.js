// The keys ⌘1 to ⌘0 on the first ten rows.

"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const { install } = require("./fake-hs.js")
const spoon = require("../../RichChooser.spoon2/init.js")

const many = (count, more = {}) => Array.from({ length: count }, (_, index) => ({ label: `row ${index}`, ...more }))

describe("the keys of the first ten rows", () => {
    /** @type {ReturnType<typeof install>} */
    let world
    beforeEach(() => { world = install(); world.modifiers = ["cmd"] })
    afterEach(() => { spoon.shutdown(); world.remove() })
    const shown = () => world.texts.filter((text) => text.startsWith("⌘"))
    const taken = () => Object.keys(world.keys).filter((key) => /^cmd\+\d$/.test(key)).length

    it("are shown in place of the keys of a row, but not on one that cannot be picked", () => {
        const rows = many(12).map((row, index) => ({ ...row, keys: ["⌘P"], enabled: index !== 1 }))
        spoon.create({ rows, rowKeys: true, layout: { listHeight: 800 }, screen: () => ({ frame: { x: 0, y: 0, w: 1600, h: 1600 }, mode: { scale: 1 } }) }).show()
        assert.deepEqual(shown(), ["⌘1", "⌘P", "⌘3", "⌘4", "⌘5", "⌘6", "⌘7", "⌘8", "⌘9", "⌘0", "⌘P", "⌘P"])
    })
    it("pick as Return does, without a modifier, and do nothing where there is no row", () => {
        const picked = []
        const chooser = spoon.create({ rows: many(3), rowKeys: true, onPick: (row, modifiers) => picked.push(row.label, modifiers) }).show()
        world.keys["cmd+0"].pressed()
        assert.deepEqual([picked, chooser.isVisible], [[], true])
        world.keys["cmd+3"].pressed()
        assert.deepEqual([picked, chooser.isVisible], [["row 2", []], false])
        chooser.show()
        world.native.press("return")
        assert.deepEqual(picked.slice(2), ["row 0", ["cmd"]], "⌘Return is still one")
    })
    it("tick a row with a checkbox, also without the option", () => {
        const rows = many(3, { checked: false })
        const picked = []
        const chooser = spoon.create({ rows, onCheck: (row, checked) => { row.checked = checked }, onPick: (row) => picked.push(row) }).show()
        world.keys["cmd+2"].pressed()
        assert.deepEqual([rows.map(({ checked }) => checked), picked, chooser.isVisible, shown()], [[false, true, false], [], true, []])
    })
    it("are left to Hammerspoon without the option, and to somebody else with false", () => {
        spoon.create({ rows: many(3) }).show()
        assert.equal(taken(), 0)
        spoon.create({ rows: many(3, { checked: false }), rowKeys: false }).show()
        assert.equal(taken(), 0)
    })
    it("go to an action that has the same one, and to the menu while it is open", () => {
        const ran = []
        const options = { rows: many(3), rowKeys: true, onAction: (id) => ran.push(id), onPick: () => ran.push("pick") }
        spoon.create({ ...options, actions: () => [{ id: "copy", label: "Copy", keys: ["⌘", "1"] }] }).show()
        world.keys["cmd+1"].pressed()
        spoon.create({ ...options, actions: () => [{ id: "a", label: "A" }, { id: "b", label: "B" }] }).show()
        world.keys["cmd+k"].pressed()
        world.keys["cmd+2"].pressed()
        assert.deepEqual([ran, world.errors], [["copy", "b"], []])
    })
    it("are given back when it closes", () => {
        const chooser = spoon.create({ rows: many(3), rowKeys: true }).show()
        assert.equal(taken(), 10)
        chooser.hide()
        assert.equal(taken(), 0)
    })
})
