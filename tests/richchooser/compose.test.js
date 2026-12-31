// Letters that are not finished yet, as with an input method for Japanese or an accent.

"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const { install } = require("./fake-hs.js")
const { create, shutdown } = require("../../RichChooser.spoon2/init.js")

/** @type {ReturnType<typeof install>} */
let world
beforeEach(() => { world = install() })
afterEach(() => { shutdown(); world.remove() })

const keys = () => Object.keys(world.keys).sort()

describe("while a letter is unfinished", () => {
    it("the placeholder is gone, and comes back when the letter is given up", () => {
        create({ rows: ["a"], placeholder: "Search" }).show()
        assert.ok(world.texts.includes("Search"))
        world.compose("に")
        assert.equal(world.texts.includes("Search"), false)
        world.compose("")
        assert.ok(world.texts.includes("Search"))
    })
    it("the placeholder does not come back for a moment when the letter is finished", () => {
        const drawn = []
        create({ rows: () => { drawn.push(world.texts.includes("Search")); return ["a"] }, placeholder: "Search" }).show()
        world.compose("に")
        const { canvas } = world
        const replace = canvas.replaceElements
        canvas.replaceElements = (elements) => { drawn.push(elements.some((one) => one.text === "Search")); return replace(elements) }
        world.unfinished = ""
        world.native.type("に")
        world.look()
        assert.ok(drawn.length > 2)
        assert.equal(drawn.includes(true), false)
    })
    it("the completion is gone, and all keys that an input method needs are given back", () => {
        create({ rows: ["safari", "notes"], wrap: true, hint: () => "safari", footer: { buttons: [{ id: "more", label: "More", keys: ["F6"] }] } }).show("sa")
        world.look()
        const before = keys()
        assert.deepEqual(before, ["f6", "pagedown", "pageup", "tab", "up"])
        assert.ok(world.texts.includes("fari"))
        world.compose("ふ")
        assert.deepEqual([keys(), world.texts.includes("fari")], [[], false])
        world.compose("")
        assert.deepEqual([keys(), world.texts.includes("fari")], [before, true])
    })
    it("the menu of actions closes, as with any letter", () => {
        create({ rows: ["a"], actions: () => ["Copy"] }).show()
        world.keys["cmd+k"].pressed()
        assert.ok(world.texts.includes("Copy"))
        world.compose("¨")
        assert.equal(world.texts.includes("Copy"), false)
    })
    it("a text of ours that is not on the screen yet is no unfinished letter", () => {
        const chooser = create({ rows: ["safari"], hint: () => "safari" }).show("sa")
        world.look()
        chooser.setText("saf")
        const { draws } = world
        world.compose("!")
        assert.equal(world.draws, draws)
    })
    it("nothing looks any more once it is closed, and none is seen without the permission", () => {
        create({ rows: ["a"] }).show().hide()
        assert.deepEqual(world.taken, [0, 0, 0])
        world.remove()
        world = install({ permission: false })
        create({ rows: ["a"], placeholder: "Search" }).show()
        world.compose("に")
        assert.ok(world.texts.includes("Search"))
    })
})
