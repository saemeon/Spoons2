// The files in host/, each against the stand-in for Hammerspoon.

"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")
const { install } = require("./fake-hs.js")
const { createField } = require("../../RichChooser.spoon2/lib/host/field.js")
const { createSurface } = require("../../RichChooser.spoon2/lib/host/surface.js")
const { takeKeys, takeShortcuts } = require("../../RichChooser.spoon2/lib/host/keys.js")
const { watchWheel } = require("../../RichChooser.spoon2/lib/host/wheel.js")
const { imageOf } = require("../../RichChooser.spoon2/lib/drawing/host/icons.js")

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
    it("posts no key without a text, or while it is closed", () => {
        const { field } = open()
        field.setText("")
        field.hide()
        field.setText("later")
        assert.deepEqual(world.posted, [])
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

describe("the place of the native field", () => {
    it("puts its text where ours is, behind a glass that grows in steps", () => {
        const left = (fieldSize) => {
            const field = createField({ onText() {}, onHighlight() {}, onPick() {}, onDismiss() {}, onClose() {} })
            field.place({ x: 200, y: 0, w: 300, h: 54 }, { fieldSize, colors: { text: "#FFFFFF" } })
            return 200 - world.native.frame.x
        }
        // As read from the same bar, built in Swift; beyond the list it goes on by about as much
        assert.deepEqual([13, 18, 24, 28, 48].map(left), [39, 44, 51, 54, 74.5])
        assert.deepEqual([left(17.6), left(60)], [44, 86.5])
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
    const font = { textSize: 10, textColor: "#FFFFFF" }
    const text = (value, frame, more) => ({ type: "text", text: value, ...font, frame, ...more })
    it("draws a text as a picture, and makes it once", () => {
        const surface = createSurface({ x: 0, y: 0, w: 99, h: 99 }, () => {}, true)
        const { canvas } = world
        const box = { type: "rectangle", frame: { x: 0, y: 0, w: 9, h: 9 } }
        surface.draw([box, text("once", { x: 3, y: 4, w: 80, h: 12 })])
        assert.equal(canvas.elements[0], box)
        assert.deepEqual([canvas.elements[1].type, canvas.elements[1].frame], ["image", { x: 3, y: 4, w: 40, h: 12 }])
        assert.deepEqual(canvas.elements[1].image, { of: [text("once", { x: 0, y: 0, w: 40, h: 12 }, { textAlignment: "left" })], size: { w: 40, h: 12 } })
        // Elsewhere, and in another chooser: the same picture. In another colour it is another one.
        const second = createSurface({ x: 0, y: 0, w: 99, h: 99 }, () => {}, true)
        second.draw([text("once", { x: 50, y: 4, w: 60, h: 12 })])
        assert.equal(world.pictures, 1)
        second.draw([text("once", { x: 50, y: 4, w: 60, h: 12 }, { textColor: "#000000" })])
        assert.equal(world.pictures, 2)
        surface.destroy()
        second.destroy()
        assert.deepEqual(world.taken, [0, 0, 0])
    })
    it("puts a picture where the text would be, on a whole pixel", () => {
        const surface = createSurface({ x: 0, y: 0, w: 99, h: 99 }, () => {}, true)
        const { canvas } = world
        const at = (value, frame, more) => { surface.draw([text(value, frame, more)]); return canvas.elements[0].frame }
        assert.deepEqual(at("mid", { x: 10, y: 0, w: 50, h: 12 }, { textAlignment: "center" }), { x: 20, y: 0, w: 30, h: 12 })
        assert.deepEqual(at("end", { x: 10, y: 0, w: 50, h: 12 }, { textAlignment: "right" }), { x: 30, y: 0, w: 30, h: 12 })
        assert.deepEqual(at("odd", { x: 10.3, y: 1.2, w: 50, h: 11.5 }), { x: 10.5, y: 1, w: 30, h: 12 })
        // Cut: the picture is made for the exact room, on a page of whole points.
        assert.deepEqual(at("much too long", { x: 0, y: 0, w: 45.5, h: 12 }), { x: 0, y: 0, w: 46, h: 12 })
        assert.equal(canvas.elements[0].image.of[0].frame.w, 45.5)
        surface.destroy()
    })
    it("draws texts as texts on a screen with other pixels, and when no picture can be made", () => {
        const plain = [text("as a text", { x: 0, y: 0, w: 95, h: 12 })]
        createSurface({ x: 0, y: 0, w: 99, h: 99 }, () => {}).draw(plain)
        assert.deepEqual(world.canvas.elements, plain)
        world.blind = true
        const surface = createSurface({ x: 0, y: 0, w: 99, h: 99 }, () => {}, true)
        const { canvas } = world
        surface.draw(plain)
        assert.deepEqual(canvas.elements, plain)
    })
    it("waits when it is told to, and then draws only the newest", () => {
        const surface = createSurface({ x: 0, y: 0, w: 9, h: 9 }, () => {})
        surface.draw([1], true)
        surface.draw([2], true)
        surface.draw([3])
        assert.deepEqual([world.draws, world.timers.size], [0, 1])
        world.pass()
        assert.deepEqual([world.draws, world.canvas.elements], [1, [3]])
        surface.draw([4], true)
        surface.destroy()
        assert.equal(world.timers.size, 0)
    })
})

describe("the keys", () => {
    it("are given back, and tab is only taken when asked for", () => {
        const pages = []
        const keys = takeKeys({ onPage: (direction) => pages.push(direction), onTab() {} })
        assert.equal(world.keys.tab, undefined)
        keys.setTab(true)
        assert.equal(world.keys.tab.enabled, true)
        world.keys.pagedown.pressed()
        world.keys.pageup.pressed()
        assert.deepEqual(pages, [1, -1])
        keys.release()
        assert.deepEqual(world.keys, {})
    })
    it("ask for tab once for each completion, also when somebody else has it", () => {
        const other = globalThis.hs.hotkey.bind([], "tab", () => {}, null)
        const keys = takeKeys({ onPage() {}, onTab() {} })
        const before = world.bound
        keys.setTab(false)
        assert.equal(world.bound, before)
        keys.setTab(true)
        keys.setTab(true)
        assert.equal(world.bound, before + 1)
        keys.setTab(false)
        keys.release()
        assert.equal(world.keys.tab, other)
        other.destroy()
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
    it("a function key is still taken, as a hotkey", () => {
        world.remove()
        world = install({ permission: false })
        const shortcuts = takeShortcuts(() => {})
        assert.deepEqual([shortcuts.set([{ id: 1, mods: [], key: "f6" }]), Object.keys(world.keys)], [[], ["f6"]])
        shortcuts.release()
        assert.deepEqual(world.keys, {})
    })
})

describe("icons", () => {
    it("are made once, and null when there is none", () => {
        const icon = { app: "com.example" }
        assert.equal(imageOf(icon), imageOf({ ...icon }))
        assert.equal(imageOf({ app: "none.such" }), null)
        assert.throws(() => imageOf({ nope: 1 }), /needs app, file, path or symbol/)
    })
    it("are large copies for an app and a file that is drawn larger than macOS gives it, and only then", () => {
        // The fake icon is 32 x 16.
        for (const icon of [{ app: "a.large.one" }, { file: "/a/large/one" }]) {
            const { copied, size: { w, h } } = imageOf(icon, "#FFFFFF", 33)
            assert.deepEqual([copied, w, h], [true, 128, 64])
            assert.equal(imageOf(icon, "#FFFFFF", 33), imageOf(icon, "#FFFFFF", 64))
            assert.deepEqual([32, undefined].map((points) => imageOf(icon, "#FFFFFF", points).copied), [undefined, undefined])
        }
        const own = new globalThis.HSImage()
        assert.equal(imageOf(own, "#FFFFFF", 64), own)
        assert.equal(imageOf({ path: "/a/picture.png" }, "#FFFFFF", 64).copied, undefined)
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
        const pure = [...read("."), ...read("layers")].filter(([name]) => !["chooser.js", "demo.js", "icondata.js"].includes(name))
        assert.ok(pure.length >= 11)
        for (const [name, code] of pure) assert.doesNotMatch(code, /\bhs\.|\bHS[A-Z]\w+|host\//, name)
    })
    it("in host/ know nothing of each other or of the rest", () => {
        for (const [name, code] of read("host")) assert.doesNotMatch(code, /require\(/, name)
    })
})
