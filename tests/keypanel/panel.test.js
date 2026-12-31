// The whole Spoon against the stand-in for Hammerspoon.

"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const { install } = require("./fake-hs.js")
const spoon = require("../../KeyPanel.spoon2/init.js")

/** @type {ReturnType<typeof install>} */
let world
beforeEach(() => { world = install() })
afterEach(() => { spoon.shutdown(); world.remove() })

const ROWS = [
    { label: "Pause", key: "d", icon: { symbol: "pause" }, stay: true },
    { label: "Louder", key: "k", description: "35", icon: { app: "x" }, stay: true, repeat: true },
    { label: "Quit" },
    { label: "Off", enabled: false },
]
function open(options = {}) {
    const log = []
    const panel = spoon.create({
        title: "Media", lines: ["Speaker: 35"], rows: ROWS,
        onPick: (row) => log.push(row.label), onDismiss: (reason) => log.push(reason), ...options,
    }).show()
    return { panel, log }
}
const NOTHING = [0, 0, 0]
/** The middle of a tile of the open panel, on the screen. */
function tileAt(index) {
    const tile = world.canvas.elements.filter((one) => one.type === "rectangle" && one.strokeColor).slice(1)[index].frame
    return [world.canvas.at.x + tile.x + 5, world.canvas.at.y + tile.y + 5]
}

describe("a key panel", () => {
    it("draws the title, the lines, and each tile with its key", () => {
        open()
        assert.equal(world.canvas.shown, true)
        // The layers one after the other: keys, labels, descriptions
        assert.deepEqual(world.texts, ["Media", "Speaker: 35", "D", "K", "Q", "Pause", "Louder", "Quit", "Off", "35"])
    })
    it("tints a symbol once, and leaves an app's picture as it is", () => {
        const { panel } = open({ rows: [{ label: "a", icon: { symbol: "tinted.once" } }, { label: "b", icon: { app: "x" } }] })
        panel.update({ title: "again" })
        assert.equal(world.tints, 1)
        assert.deepEqual(world.canvas.elements.filter((one) => one.type === "image").map((one) => one.image.shows), ["#F2F2F2", "x"])
    })
    it("draws the rest when an icon cannot be made", () => {
        open({ rows: [{ label: "a", icon: { symbol: "none" } }, { label: "b", icon: {} }] })
        assert.ok(world.texts.includes("b"))
        assert.deepEqual(world.errors, ["[KeyPanel] icon: an icon needs app, file, path or symbol"])
    })

    it("stays open for a row that says so, and closes before it reports another", () => {
        const seen = []
        const { panel, log } = open({ onPick: (row) => seen.push([row.label, panel.isVisible]) })
        world.press("d", "q")
        assert.deepEqual([seen, log, world.taken], [[["Pause", true], ["Quit", false]], [], NOTHING])
    })
    it("picks again while a key is held only for a row that repeats", () => {
        const { log } = open()
        world.hold("k")
        world.hold("d")
        world.hold("z")
        assert.deepEqual(log, ["Louder"])
    })
    it("does nothing for a letter without a tile and for a row that cannot be picked", () => {
        const { panel, log } = open()
        world.press("z", "o")
        panel.select(3)
        world.press("return")
        assert.deepEqual([log, panel.isVisible], [[], true])
    })
    it("moves with the arrows, not past the ends, and picks with return", () => {
        const { panel, log } = open({ rows: [..."abcdef"].map((label) => ({ label, stay: true })) })
        const after = (...keys) => { world.press(...keys); return panel.selected.label }
        // Four side by side
        assert.deepEqual([after("left"), after("right"), after("down"), after("down"), after("up")], ["a", "b", "f", "f", "b"])
        world.press("return")
        assert.deepEqual(log, ["b"])
    })

    it("closes with escape, and with backspace when nobody wants it", () => {
        const first = open()
        world.press("escape")
        const second = open()
        world.press("delete")
        const back = []
        const third = open({ onBack: () => back.push("back") })
        world.press("delete")
        assert.deepEqual([first.log, second.log, third.log, back, third.panel.isVisible], [["escape"], ["escape"], [], ["back"], true])
    })
    it("picks a tile that is clicked, and closes at a click beside the panel", () => {
        const { log } = open()
        world.click(...tileAt(1))
        assert.deepEqual(log, ["Louder"])
        // In the room for the shadow, which belongs to the canvas but not to the panel
        world.click(world.canvas.at.x + 5, world.canvas.at.y + 5)
        assert.deepEqual([log, world.taken], [["Louder", "away"], NOTHING])
    })
    it("picks nothing when the mouse is let go on another tile", () => {
        const { log } = open()
        const [x, y] = tileAt(0)
        const [other] = tileAt(1)
        const { at } = world.canvas
        world.mouse("mouseDown", x - at.x, y - at.y)
        world.mouse("mouseUp", other - at.x, y - at.y)
        world.mouse("mouseUp", x - at.x, y - at.y)
        assert.deepEqual(log, [])
    })

    it("takes its keys at once and is drawn after its delay", () => {
        const { panel, log } = open({ delay: 0.2 })
        assert.deepEqual([world.canvas.shown, [...world.timers][0].seconds], [false, 0.2])
        world.press("d")
        world.tick()
        assert.deepEqual([log, world.canvas.shown], [["Pause"], true])
        // Drawn now, so a click on a tile is a pick.
        world.click(...tileAt(0))
        assert.deepEqual([log.splice(1), panel.isVisible], [["Pause"], true])
        panel.hide().show()
        // It is not drawn yet, so a click on its place is a click elsewhere.
        world.click(...tileAt(0))
        assert.deepEqual([log, world.taken], [["Pause", "away"], NOTHING])
    })

    it("shows other rows in the same canvas, with their keys", () => {
        const { panel, log } = open()
        const { canvas } = world
        panel.update({ rows: [{ label: "Zoom", stay: true }], lines: [] })
        assert.equal(world.canvas, canvas)
        assert.deepEqual(world.texts, ["Media", "Z", "Zoom"])
        world.press("d", "z")
        assert.deepEqual(log, ["Zoom"])
        panel.hide().update({ title: "Later" }).show()
        assert.equal(world.texts[0], "Later")
    })
    it("can be closed or changed by its own callbacks", () => {
        const { panel } = open({ onPick: (row) => row.label === "Pause" ? panel.update({ rows: ["New"] }) : panel.hide(), rows: [ROWS[0], ROWS[1]] })
        world.press("d")
        assert.ok(world.texts.includes("New"))
        panel.update({ rows: ROWS })
        world.press("k")
        assert.deepEqual(world.taken, NOTHING)
    })

    it("gives everything back, and leaves a key that somebody else has", () => {
        world.remove()
        world = install({ owned: ["q", "escape"] })
        const { panel } = open()
        // 36 letters and digits, 4 arrows, return, backspace and escape, without two
        assert.equal(Object.keys(world.keys).length, 41)
        panel.hide().hide()
        assert.deepEqual(world.taken, NOTHING)
    })
    it("dismisses the one that is open", () => {
        const first = open()
        const second = open()
        assert.deepEqual([first.log, first.panel.isVisible, second.panel.isVisible], [["away"], false, true])
        assert.equal(world.canvases.size, 1)
    })
    it("gives everything back when it cannot open", () => {
        const panel = spoon.create({ rows: ROWS })
        const { create } = globalThis.hs.hotkey
        globalThis.hs.hotkey.create = () => { throw new Error("oh") }
        assert.throws(() => panel.show(), /oh/)
        assert.deepEqual([panel.isVisible, world.taken], [false, NOTHING])
        globalThis.hs.hotkey.create = create
        assert.equal(panel.show().isVisible, true)
    })
    it("goes on when a callback fails, and says so once", () => {
        const { panel } = open({ onPick: () => { throw new Error("oh") } })
        world.press("d", "d")
        assert.deepEqual([world.errors, panel.isVisible], [["[KeyPanel] onPick: oh"], true])
    })
    it("works without the Accessibility permission and without rows", () => {
        world.remove()
        world = install({ permission: false })
        const { panel } = open({ rows: undefined })
        world.press("return", "down", "a")
        assert.equal(panel.selected, null)
        panel.hide()
        assert.deepEqual(world.taken, NOTHING)
    })
    it("says at once that a look is wrong", () => {
        assert.throws(() => spoon.create({ look: "nope" }), /no look "nope"/)
    })
})

describe("the demo", () => {
    it("leads to other rows and back", () => {
        const panel = spoon.demo("guide")
        world.press("m", "k")
        assert.deepEqual(world.texts.slice(0, 2), ["Media", "Volume: 40"])
        world.press("delete")
        assert.equal(world.texts[0], "Key Panel")
        world.press("delete")
        assert.deepEqual([panel.isVisible, world.errors], [false, []])
    })
})
