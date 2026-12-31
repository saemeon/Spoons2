// The files in host/, each against the stand-in for Hammerspoon.

"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")
const { install } = require("./fake-hs.js")
const { createField } = require("../../RichChooser.spoon2/lib/host/field.js")
const { createSurface } = require("../../RichChooser.spoon2/lib/host/surface.js")
const { takeKeys } = require("../../RichChooser.spoon2/lib/host/keys.js")
const { watchWheel } = require("../../RichChooser.spoon2/lib/host/wheel.js")
const { imageOf } = require("../../RichChooser.spoon2/lib/host/icons.js")

/** @type {ReturnType<typeof install>} */
let world
beforeEach(() => { world = install() })
afterEach(() => world.remove())

describe("the search field", () => {
    const ROWS = [{ label: "apple" }, { label: "berry", enabled: false }, { label: "cherry" }]
    function open() {
        const log = []
        const field = createField({
            onText: (text) => log.push(["text", text]), onHighlight: (index) => log.push(["highlight", index]), onPick: (index) => log.push(["pick", index]),
            onDismiss: () => log.push(["dismiss"]), onClose: () => log.push(["close"]),
        })
        field.setRows(ROWS, 0)
        field.show()
        return { field, log, native: world.native }
    }

    it("reports arrow keys, but not what we changed ourselves", () => {
        const { field, log, native } = open()
        field.setRows([...ROWS], 1)
        field.setText("x")
        world.tick()
        assert.deepEqual([log, native.query, native.selectedRow], [[], "x", 1])
        native.press("down")
        assert.deepEqual(log, [["highlight", 2]])
    })
    it("closes before it reports a pick or a dismissal", () => {
        const first = open()
        first.native.press("return")
        assert.deepEqual(first.log, [["close"], ["pick", 0]])
        const second = open()
        second.native.press("escape")
        assert.deepEqual(second.log, [["close"], ["dismiss"]])
    })
    it("reports only that it closed when we close it", () => {
        const { field, log } = open()
        field.hide()
        field.hide()
        assert.deepEqual(log, [["close"]])
    })
    it("keeps what was typed before a given text was set", () => {
        const { field, log, native } = open()
        field.hide()
        field.show("late")
        native.letter("a")
        world.tick()
        assert.deepEqual([native.query, log.at(-1)], ["a", ["text", "a"]])
    })
    it("sets no text once it is closed", () => {
        const { field, native } = open()
        field.setText("late")
        field.hide()
        world.tick()
        assert.equal(native.query, "")
    })
    it("stays open on a row that is not enabled", () => {
        const { field, log, native } = open()
        field.pick(1)
        assert.deepEqual([log, native.isVisible], [[], true])
    })
    it("keeps all rows when its text is set", () => {
        const { field, native } = open()
        field.setText("cherry")
        world.tick()
        assert.equal(native.items.length, 3)
    })
})

describe("the surface", () => {
    it("measures a text once, and does not remember without end", () => {
        const surface = createSurface({ x: 0, y: 0, w: 9, h: 9 }, () => {})
        assert.equal(surface.width("abc", { textSize: 10 }), 30)
        surface.width("abc", { textSize: 10 })
        assert.equal(world.measured, 1)
        surface.width("abc", { textSize: 10, textWeight: "bold" })
        assert.equal(world.measured, 2)
        for (let n = 0; n < 5000; n++) surface.width(`${n}`, { textSize: 10 })
        surface.width("abc", { textSize: 10 })
        assert.equal(world.measured, 5003)
    })
})

describe("the keys", () => {
    it("are given back, and tab is only taken when asked for", () => {
        const pages = []
        const keys = takeKeys({ onPage: (direction) => pages.push(direction), onTab() {} })
        assert.equal(world.keys.tab.enabled, false)
        keys.setTab(true)
        assert.equal(world.keys.tab.enabled, true)
        world.keys.pagedown.pressed()
        world.keys.pageup.pressed()
        assert.deepEqual(pages, [1, -1])
        keys.release()
        assert.deepEqual(world.keys, {})
    })
})

describe("the wheel", () => {
    it("turns lines into points, down when the content moves up", () => {
        const seen = []
        const wheel = watchWheel((...values) => seen.push(values))
        world.wheel(-3, 5, 6)
        world.wheel(0, 5, 6)
        assert.deepEqual(seen, [[30, 5, 6]])
        wheel.release()
        assert.equal(world.taps.size, 0)
    })
})

describe("without the Accessibility permission", () => {
    it("the keys and the wheel do nothing, and fail nothing", () => {
        world.remove()
        world = install({ permission: false })
        takeKeys({ onPage() {}, onTab() {} }).release()
        watchWheel(() => {}).release()
        assert.deepEqual(world.taken, [0, 0, 0])
    })
})

describe("icons", () => {
    it("are made once, and null when there is none", () => {
        const icon = { app: "com.example" }
        assert.equal(imageOf(icon), imageOf({ ...icon }))
        assert.equal(imageOf({ app: "none.such" }), null)
        assert.throws(() => imageOf({ nope: 1 }), /needs app, file, path or symbol/)
    })
    it("are not remembered without end", () => {
        const first = imageOf({ file: "/first" })
        for (let n = 0; n < 1000; n++) imageOf({ file: `/${n}` })
        assert.notEqual(imageOf({ file: "/first" }), first)
    })
})

describe("the parts", () => {
    const LIB = path.join(__dirname, "../../RichChooser.spoon2/lib")
    const read = (dir) => fs.readdirSync(path.join(LIB, dir)).filter((name) => name.endsWith(".js")).map((name) => [name, fs.readFileSync(path.join(LIB, dir, name), "utf8").replace(/^\s*(\/\/|\/?\*).*$/gm, "")])

    it("that are pure do not touch Hammerspoon or the files that do", () => {
        const pure = [...read("."), ...read("layers")].filter(([name]) => !["chooser.js", "demo.js"].includes(name))
        assert.ok(pure.length >= 11)
        for (const [name, code] of pure) assert.doesNotMatch(code, /\bhs\.|\bHS[A-Z]\w+|host\//, name)
    })
    it("in host/ know nothing of each other or of the rest", () => {
        for (const [name, code] of read("host")) assert.doesNotMatch(code, /require\(/, name)
    })
})
