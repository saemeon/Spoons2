// How the parts work together, and what happens when a callback fails.

"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const { install } = require("./fake-hs.js")
const spoon = require("../../RichChooser.spoon2/init.js")
const { resolve } = require("../../RichChooser.spoon2/lib/looks.js")
const { create } = spoon

/** @type {ReturnType<typeof install>} */
let world
beforeEach(() => { world = install() })
afterEach(() => { spoon.shutdown(); world.remove() })

const many = (count) => Array.from({ length: count }, (_, index) => ({ label: `row ${index}` }))
const settled = () => new Promise((done) => { setImmediate(done) })
const fail = () => { throw new Error("oh") }

// The panel begins at 160 for a screen of 1000 by 800. On the canvas: the margin of 48, the field
// of 54, then a padding of 6, so row 0 is from 108 to 148 and row 1 from 148 to 188.
const ROW_1 = 160

describe("a chooser", () => {
    it("draws the rows for the text, and picks the highlighted one", () => {
        const picked = []
        create({ rows: (text) => [{ label: `${text}1` }, { label: `${text}2` }], onPick: (row, modifiers) => picked.push(row.label, modifiers) }).show()
        world.native.type("x")
        assert.ok(world.texts.includes("x2"))
        world.native.press("down")
        world.native.press("return")
        assert.deepEqual(picked, ["x2", ["cmd"]])
    })
    it("opens with a text", () => {
        const asked = []
        const chooser = create({ rows: (text) => { asked.push(text); return many(1) } }).show("abc")
        world.tick()
        assert.deepEqual([asked, chooser.text, world.native.query], [["abc"], "abc", "abc"])
    })
    it("puts the caret behind a text it opens with, or gets right after", () => {
        const first = create({ rows: many(1) }).show("ze")
        world.tick()
        world.native.letter("t")
        assert.equal(first.text, "zet")
        const second = create({ rows: many(1) }).show("old").setText("ze")
        world.tick()
        world.native.letter("t")
        assert.equal(second.text, "zet")
    })
    it("has its text at the same height each time it opens", () => {
        for (const rows of [many(3), []]) {
            const chooser = create({ rows }).show()
            const { y } = world.native.frame
            // The panel begins at 160. The field is 54 high there, and so is the native one.
            assert.equal(y, 160)
            assert.equal(chooser.hide().show() && world.native.frame.y, y)
        }
    })
    it("places the native field on the upper of two points when it does not fit evenly", () => {
        // The field is 53 high and the native one 54, so half a point is left. Its text is half a point low already.
        create({ rows: many(1), layout: { fieldHeight: 53 } }).show()
        assert.equal(world.native.frame.y, 159)
    })
    it("keeps the two highlights together while it waits for rows", async () => {
        for (const change of [(chooser) => chooser.setText("x"), () => world.native.type("x")]) {
            const picked = []
            const waiting = new Promise(() => {})
            const chooser = create({ rows: (text) => text ? waiting : Promise.resolve(many(5)), onPick: (row) => picked.push(row.label) }).show()
            await settled()
            chooser.select(3)
            change(chooser)
            assert.equal(chooser.selected.label, "row 3")
            world.native.press("return")
            assert.deepEqual(picked, ["row 3"])
        }
    })
    it("can highlight another row while it opens", () => {
        const chooser = create({ rows: many(5), onHighlight: () => chooser.select(2) })
        chooser.show()
        assert.deepEqual([chooser.selected.label, world.native.selectedRow], ["row 2", 2])
    })
    it("drops an answer to an older text", async () => {
        const answers = {}
        create({ rows: (text) => new Promise((done) => { answers[text] = done }) }).show()
        world.native.type("a")
        world.native.type("ab")
        answers.ab([{ label: "new" }])
        await settled()
        answers.a([{ label: "old" }])
        await settled()
        assert.ok(world.texts.includes("new") && !world.texts.includes("old"))
    })
    it("says nothing of no results while it waits", async () => {
        let answer
        create({ rows: () => new Promise((done) => { answer = done }) }).show()
        assert.ok(!world.texts.includes("No results"))
        answer([])
        await settled()
        assert.ok(world.texts.includes("No results"))
    })
    it("takes a completion with tab, which is free without one", () => {
        const chooser = create({ rows: many(2), hint: () => "Safari" }).show()
        assert.equal(world.keys.tab, undefined)
        world.native.type("sa")
        assert.equal(world.keys.tab.enabled, true)
        world.keys.tab.pressed()
        assert.deepEqual([chooser.text, world.native.query, world.keys.tab], ["safari", "safari", undefined])
    })
    it("only draws a completion when Tab is somebody else's", () => {
        create({ rows: many(2), hint: () => "Safari", takesTab: false }).show()
        world.native.type("sa")
        assert.deepEqual([world.keys.tab, world.texts.includes("fari")], [undefined, true])
    })
    it("asks for no tab at opening without a completion, and works when somebody else has it", () => {
        const { bind } = globalThis.hs.hotkey
        const asked = []
        globalThis.hs.hotkey.bind = (mods, name, ...rest) => { asked.push(name); return name === "tab" ? null : bind(mods, name, ...rest) }
        try {
            const chooser = create({ rows: many(2), hint: () => "Safari" }).show()
            assert.ok(!asked.includes("tab"))
            world.native.type("sa")
            chooser.refresh()
            assert.deepEqual([asked.filter((name) => name === "tab").length, chooser.isVisible, chooser.text], [1, true, "sa"])
        } finally {
            globalThis.hs.hotkey.bind = bind
        }
    })
    it("moves by a page, and stops at the ends", () => {
        const chooser = create({ rows: many(30) }).show()
        world.keys.pagedown.pressed()
        assert.equal(chooser.selected.label, "row 9") // 400 / 40, less one
        for (let n = 0; n < 5; n++) world.keys.pagedown.pressed()
        assert.equal(chooser.selected.label, "row 29")
        assert.ok(world.texts.includes("row 29"))
        for (let n = 0; n < 5; n++) world.keys.pageup.pressed()
        assert.equal(chooser.selected.label, "row 0")
    })
    it("keeps the highlighted row when it asks again", () => {
        let rows = many(5)
        const chooser = create({ rows: () => rows }).show()
        chooser.select(3)
        rows = [{ label: "new" }, ...rows]
        chooser.refresh()
        assert.equal(chooser.selected.label, "row 3")
        const picked = world.native.items[world.native.selectedRow]
        assert.equal(picked.text, "row 3")
    })
    it("tells the highlighted row, the first one too, and null for none", () => {
        const told = []
        create({ rows: (text) => text ? [] : many(2), onHighlight: (row) => told.push(row?.label ?? null) }).show()
        world.native.press("down")
        world.native.type("x")
        assert.deepEqual([told[0], told[1], told.at(-1)], ["row 0", "row 1", null])
    })
    it("does not tell the old rows when a text is typed", () => {
        const told = []
        create({ rows: (text) => many(3).map(({ label }) => ({ label: text + label })), onHighlight: (row) => told.push(row.label) }).show()
        world.native.press("down")
        world.native.type("x")
        assert.deepEqual(told, ["row 0", "row 1", "xrow 0"])
    })
    it("dismisses another one that is open, before it takes the keys", () => {
        let dismissed = 0
        const first = create({ rows: many(1), hint: () => "Safari", onDismiss: () => dismissed++ }).show("sa")
        const second = create({ rows: many(1), hint: () => "Safari" }).show("sa")
        assert.deepEqual([first.isVisible, second.isVisible, dismissed, world.canvases.size], [false, true, 1, 1])
        world.keys.tab.pressed()
        assert.equal(second.text, "safari")
    })
    it("tells a dismissal from being closed, and leaves nothing behind", () => {
        let dismissed = 0
        const chooser = create({ rows: many(1), onDismiss: () => dismissed++ }).show()
        chooser.hide()
        assert.equal(dismissed, 0)
        chooser.show()
        world.native.press("escape")
        assert.equal(dismissed, 1)
        assert.deepEqual([chooser.isVisible, world.taken], [false, [0, 0, 0]])
    })
    it("can open another one from a pick", () => {
        const second = create({ rows: ["next"] })
        create({ rows: ["first"], onPick: () => second.show() }).show()
        world.natives[1].press("return")
        assert.deepEqual([second.isVisible, world.canvases.size, world.texts.includes("next")], [true, 1, true])
    })
    it("is closed by shutdown, whoever made it", () => {
        const chooser = create({ rows: many(1) }).show()
        spoon.shutdown()
        assert.deepEqual([chooser.isVisible, world.taken], [false, [0, 0, 0]])
    })
    it("lets the field show a letter first: the rows are there at once, the panel is drawn after it", () => {
        const picked = []
        const chooser = create({ rows: (text) => [`${text}1`, `${text}2`], onPick: (row) => picked.push(row.label) }).show()
        const { draws } = world
        world.hurried = true
        world.native.type("a")
        world.native.type("ab")
        assert.deepEqual([world.draws, chooser.selected.label], [draws, "ab1"])
        world.pass()
        assert.equal(world.draws, draws + 1)
        assert.ok(world.texts.includes("ab2"))
        // Return right after a letter picks the row for that letter, and nothing is drawn after the closing.
        world.native.type("abc")
        world.native.press("return")
        assert.deepEqual([picked, world.timers.size, world.taken], [["abc1"], 0, [0, 0, 0]])
    })
    it("draws its texts as pictures on a screen with two pixels for a point", () => {
        world.remove()
        world = install({ scale: 2 })
        const chooser = create({ rows: many(3) }).show()
        const [panel] = [...world.canvases]
        assert.ok(world.pictures > 0 && !panel.elements.some((one) => one.type === "text"))
        chooser.hide()
        assert.deepEqual(world.taken, [0, 0, 0])
    })
    it("runs the demo in every look", () => {
        for (const layout of Object.keys(spoon.layouts)) spoon.demo({ layout }).setText("se").hide()
        assert.deepEqual(world.errors, [])
    })
})

describe("the mouse", () => {
    it("picks a row by a click that begins and ends on it", () => {
        const picked = []
        create({ rows: many(3), onPick: (row) => picked.push(row.label) }).show()
        world.mouse("mouseDown", 100, ROW_1)
        world.mouse("mouseUp", 100, ROW_1 + 40)
        world.mouse("mouseUp", 100, ROW_1)
        assert.deepEqual(picked, [])
        world.click(100, ROW_1)
        assert.deepEqual(picked, ["row 1"])
    })
    it("does nothing on an empty part of the panel, or on a row that is not enabled", () => {
        const picked = []
        const chooser = create({ rows: [{ label: "a" }, { label: "b", enabled: false }], onPick: (row) => picked.push(row.label) }).show()
        world.click(100, 104) // in the padding above row 0
        world.click(100, 5) // outside the panel
        world.click(100, ROW_1)
        assert.deepEqual([picked, chooser.isVisible], [[], true])
    })
    it("does not pick a row that came under it while it was pressed", () => {
        const picked = []
        let rows = many(3)
        const chooser = create({ rows: () => rows, onPick: (row) => picked.push(row.label) }).show()
        world.mouse("mouseDown", 100, ROW_1)
        rows = [{ label: "new" }, ...many(3)]
        chooser.refresh()
        world.mouse("mouseUp", 100, ROW_1)
        assert.deepEqual([picked, chooser.isVisible], [[], true])
    })
    it("runs a button and stays open", () => {
        const ran = []
        const chooser = create({ rows: many(1), footer: { buttons: [{ id: "more", label: "More" }] }, onButton: (id, row) => ran.push(id, row.label) }).show()
        const label = world.canvas.elements.find((one) => one.text === "More")
        world.click(label.frame.x + 5, label.frame.y + 5)
        assert.deepEqual([ran, chooser.isVisible], [["more", "row 0"], true])
    })
    it("scrolls without moving the highlight, and hovers the row that comes under it", () => {
        const chooser = create({ rows: many(30) }).show()
        world.mouse("mouseMove", 200, ROW_1)
        // The canvas is at 112, 112
        world.wheel(-8, 112 + 200, 112 + ROW_1) // 80 points: two rows
        assert.ok(!world.texts.includes("row 0") && world.texts.includes("row 11"))
        assert.equal(chooser.selected.label, "row 0")
        const hovered = world.canvas.elements.filter((one) => one.fillColor === resolve({}, "dark").colors.hover)
        assert.deepEqual(hovered.map((one) => one.frame.y), [148])
        world.wheel(8, 5, 5)
        assert.ok(!world.texts.includes("row 0"))
    })
    it("draws only when something else is under it", () => {
        create({ rows: many(3) }).show()
        world.mouse("mouseMove", 100, ROW_1)
        const { draws } = world
        world.mouse("mouseMove", 105, ROW_1 + 2)
        assert.equal(world.draws, draws)
        world.mouse("mouseExit", 0, 0)
        assert.equal(world.draws, draws + 1)
    })
})

describe("the footer's keys", () => {
    const more = { id: "more", label: "More", keys: ["⌘", "K"] }

    it("run their button for the highlighted row and stay open", () => {
        const ran = []
        const chooser = create({ rows: many(2), footer: { buttons: [more] }, onButton: (id, row) => ran.push(id, row.label) }).show()
        world.native.press("down")
        world.keys["cmd+k"].pressed()
        assert.deepEqual([ran, chooser.isVisible], [["more", "row 1"], true])
        chooser.hide()
        assert.deepEqual(world.taken, [0, 0, 0])
    })
    it("follow the footer of the row, and are taken only once while they stay", () => {
        const ran = []
        create({
            rows: many(3), onButton: (id) => ran.push(id),
            footer: (row) => ({ buttons: [{ ...more, id: row.label }, ...row.label === "row 2" ? [{ id: 2, label: "x", keys: ["⌥", "X"] }] : []] }),
        }).show()
        const { bound } = world
        world.native.press("down")
        world.keys["cmd+k"].pressed()
        assert.deepEqual([ran, world.bound], [["row 1"], bound])
        world.native.press("down")
        assert.ok(world.keys["alt+x"])
        world.native.press("up")
        assert.ok(!world.keys["alt+x"] && world.keys["cmd+k"])
    })
    it("may close the chooser", () => {
        const chooser = create({ rows: many(1), footer: { buttons: [more] }, onButton: () => chooser.hide() }).show()
        world.keys["cmd+k"].pressed()
        assert.deepEqual([chooser.isVisible, world.taken, world.errors], [false, [0, 0, 0], []])
    })
    it("leave Return to the field", () => {
        const picked = []
        create({ rows: many(1), footer: { buttons: [{ id: "open", label: "Open", keys: ["↩"] }] }, onPick: (row) => picked.push(row.label) }).show()
        assert.deepEqual(Object.keys(world.keys).sort(), ["pagedown", "pageup"])
        world.native.press("return")
        assert.deepEqual(picked, ["row 0"])
    })
    it("can be a function key, which runs its button once while it is held", () => {
        const ran = []
        const chooser = create({ rows: many(1), footer: { buttons: [{ ...more, keys: ["F6"] }] }, onButton: (id) => ran.push(id) }).show()
        const key = world.keys.f6
        key.pressed()
        key.pressed()
        assert.deepEqual(ran, ["more"])
        key.released()
        key.pressed()
        assert.deepEqual(ran, ["more", "more"])
        chooser.hide()
        assert.deepEqual([world.taken, world.keys, world.errors], [[0, 0, 0], {}, []])
    })
    it("run a button beside the search field too, whose text ends before it", () => {
        const ran = []
        const layout = { extends: "large", field: { slots: [{ image: "logo", size: 20, gap: 10 }, { input: true }, { buttons: "buttons" }] } }
        const place = (options) => {
            const chooser = create({ rows: many(1), ...options }).show()
            const { x, w } = world.native.place
            return { chooser, x, end: x + w }
        }
        const plain = place({ layout: "large" })
        plain.chooser.hide()
        const own = place({ layout, logo: { symbol: "star" }, fieldButtons: [{ id: "add", icon: { symbol: "plus" }, keys: ["⌘", "J"] }], onButton: (id) => ran.push(id) })
        world.keys["cmd+j"].pressed()
        const area = world.canvas.elements.findLast((one) => one.roundedRectRadii === 6)
        world.click(area.frame.x + 2, area.frame.y + 2)
        assert.deepEqual(ran, ["add", "add"])
        assert.equal(own.x - plain.x, 30)
        assert.equal(own.end, 160 + area.frame.x - 48)
        own.chooser.hide()
    })
    it("that are taken already are named once, and the button can still be clicked", () => {
        globalThis.hs.hotkey.bind(["cmd"], "k", () => {})
        const ran = []
        create({ rows: many(2), footer: { buttons: [more, { ...more, id: "same", label: "Same" }] }, onButton: (id) => ran.push(id) }).show()
        world.native.press("down")
        assert.deepEqual(world.errors, ["[RichChooser] footer: two buttons or actions have the keys ⌘ K", "[RichChooser] footer: the keys ⌘ K are taken already"])
        const label = world.canvas.elements.find((one) => one.text === "More")
        world.click(label.frame.x + 5, label.frame.y + 5)
        assert.deepEqual(ran, ["more"])
        delete world.keys["cmd+k"]
    })
})

describe("the menu of actions", () => {
    const actions = (row) => [{ id: "open", label: `open ${row.label}` }, { label: "copy", keys: ["⌥", "C"] }, { id: "off", label: "off", enabled: false, keys: ["⌥", "O"] }]
    /** Opens a chooser on "row 1" and its menu. */
    function openMenu(options = {}) {
        const ran = []
        const chooser = create({ rows: many(3), actions, onAction: (id, row) => ran.push([id, row.label]), onPick: () => ran.push("pick"), onDismiss: () => ran.push("dismiss"), ...options }).show()
        world.native.press("down")
        world.keys["cmd+k"].pressed()
        return { chooser, ran }
    }
    const isOpen = () => world.texts.includes("copy")

    it("runs the highlighted action for the row, and closes the chooser", () => {
        const { chooser, ran } = openMenu()
        assert.ok(isOpen())
        world.native.press("down")
        assert.equal(chooser.selected.label, "row 1")
        world.native.press("return")
        assert.deepEqual([ran, chooser.isVisible, world.taken, world.errors], [[["copy", "row 1"]], false, [0, 0, 0], []])
    })
    it("goes away with Escape or its keys, and the list is as before", () => {
        const { chooser, ran } = openMenu()
        world.native.press("down")
        world.keys.escape.pressed()
        assert.deepEqual([isOpen(), chooser.isVisible, chooser.selected.label, world.keys.escape], [false, true, "row 1", undefined])
        world.keys["cmd+k"].pressed()
        assert.ok(isOpen())
        world.keys["cmd+k"].pressed()
        assert.ok(!isOpen())
        world.native.press("return")
        assert.deepEqual(ran, ["pick"])
    })
    it("goes away when something is typed, also while the rows are on their way", () => {
        const { chooser } = openMenu({ rows: (text) => text ? new Promise(() => {}) : many(3) })
        world.native.type("x")
        assert.deepEqual([isOpen(), chooser.text, chooser.selected.label, world.native.items.length], [false, "x", "row 1", 3])
    })
    it("stays when the row is still there after a refresh, and goes when it is not", () => {
        let count = 3
        const { chooser, ran } = openMenu({ rows: () => many(count) })
        chooser.refresh()
        assert.ok(isOpen())
        count = 1
        chooser.refresh()
        assert.ok(!isOpen())
        world.native.press("return")
        assert.deepEqual(ran, ["pick"])
    })
    it("runs an action by its keys without the menu, but not one that is not enabled", () => {
        const ran = []
        const chooser = create({ rows: many(1), actions, onAction: (id, row) => ran.push(id, row.label) }).show()
        assert.equal(world.keys["alt+o"], undefined)
        world.keys["alt+c"].pressed()
        assert.deepEqual([ran, chooser.isVisible, world.taken], [["copy", "row 0"], false, [0, 0, 0]])
    })
    it("leaves an action that is not enabled, and stays open", () => {
        const { chooser, ran } = openMenu()
        world.native.press("down")
        world.native.press("down")
        world.native.press("return")
        assert.deepEqual([ran, chooser.isVisible, isOpen()], [[], true, true])
    })
    it("can be clicked, and a click outside only closes it", () => {
        const { chooser, ran } = openMenu()
        const { frame } = world.canvas.elements.find((one) => one.text === "copy")
        world.click(100, ROW_1)
        assert.deepEqual([isOpen(), chooser.isVisible, ran], [false, true, []])
        world.keys["cmd+k"].pressed()
        world.click(frame.x + 2, frame.y + 2)
        assert.deepEqual(ran, [["copy", "row 1"]])
    })
    it("tells nobody about its highlight, and closes for select() and setText()", () => {
        const seen = []
        const { chooser } = openMenu({ onHighlight: (row) => seen.push(row.label) })
        world.native.press("down")
        assert.deepEqual(seen, ["row 0", "row 1"])
        chooser.select(2)
        assert.deepEqual([isOpen(), chooser.selected.label], [false, "row 2"])
        world.keys["cmd+k"].pressed()
        chooser.setText("a")
        assert.ok(!isOpen())
    })
    it("has no button without actions, and names a mistake in them", () => {
        create({ rows: many(1), actions: () => [] }).show()
        assert.deepEqual([world.keys["cmd+k"], world.texts.includes("Actions")], [undefined, false])
        const chooser = create({ rows: many(1), actions: fail }).show()
        assert.deepEqual([chooser.isVisible, world.errors.length], [true, 1])
    })
    it("is gone when the chooser is closed and opens again on the same row", () => {
        const { chooser, ran } = openMenu({ rows: many(1) })
        chooser.hide().show()
        assert.ok(!isOpen())
        world.native.press("return")
        assert.deepEqual(ran, ["pick"])
    })
})

describe("a chooser over another one", () => {
    const LETTERS = ["copy", "cut", "move"]
    /** Opens a chooser on "row 1" and a small one over it. */
    function openBoth(more = {}) {
        const told = []
        const list = create({ rows: many(9), onPick: () => told.push("list"), onDismiss: () => told.push("list left") }).show("a")
        world.native.press("down")
        const [behind] = world.canvases
        const small = create({
            over: list, placeholder: "Do", rows: (text) => LETTERS.filter((one) => one.includes(text)).map((label) => ({ label })),
            onPick: (row) => told.push(row.label), onDismiss: () => told.push("left"), ...more,
        }).show()
        const front = [...world.canvases].at(-1)
        const drawn = (canvas) => canvas.elements.filter((one) => one.type === "text").map((one) => one.text)
        const panel = () => front.elements[0].frame
        return { told, list, small, behind, front, drawn, panel }
    }

    it("leaves the other one on the screen, without its keys, and has the keyboard", () => {
        const { told, list, small, behind, front, drawn } = openBoth()
        assert.deepEqual([world.canvases.size, drawn(behind).includes("row 1"), drawn(front)], [2, true, ["Do", "copy", "cut", "move"]])
        assert.deepEqual([list.isVisible, small.isVisible, told, world.errors], [false, true, [], []])
        world.native.type("c")
        assert.deepEqual([drawn(front).includes("move"), drawn(behind).includes("row 2")], [false, true])
        world.native.press("down")
        world.native.press("return")
        assert.deepEqual([told, world.taken], [["cut"], [0, 0, 0]])
    })
    it("draws the text of the other one, which has no native field any more", () => {
        const empty = create({ rows: many(9), placeholder: "Find" }).show()
        const placeholder = world.canvas.elements.find((one) => one.text === "Find")
        empty.hide()
        const { behind, drawn } = openBoth()
        const text = behind.elements.filter((one) => one.text === "a")
        assert.deepEqual([text.length, text[0]?.frame], [1, placeholder.frame])
        assert.ok(drawn(behind).includes("row 1"))
    })
    it("begins at the highlighted row, at the right, and keeps its field at the same place below the rows", () => {
        const { front, panel } = openBoth()
        const { x, y } = front.frame()
        // Row 1 is from 148 to 188 on a canvas that begins at 160 less its margin of 48.
        assert.equal(y + panel().y, 160 - 48 + 148)
        // The other panel is 680 wide in the middle of 1000. The small one is 20 over its edge, as the menu is.
        assert.equal(x + panel().x + panel().w, 860)
        const field = world.native.frame.y
        const end = panel().y + panel().h
        world.native.type("m")
        assert.ok(panel().h < 100)
        assert.deepEqual([panel().y + panel().h, world.native.frame.y], [end, field])
        assert.ok(field > y + panel().y + 30, "below the one row")
    })
    it("goes away with the other one, for escape and for a click on that one", () => {
        for (const leave of [() => world.native.press("escape"), ({ behind }) => { behind.mouse("mouseDown", 60, 60); behind.mouse("mouseUp", 60, 60) }]) {
            const both = openBoth()
            leave(both)
            assert.deepEqual([both.told, world.taken], [["left"], [0, 0, 0]])
        }
    })
    it("lets the other one open again when it is left", () => {
        /** @type {any} */
        let list
        const both = openBoth({ onDismiss: () => list.show("a") })
        list = both.list
        world.native.press("escape")
        assert.deepEqual([list.isVisible, world.canvases.size], [true, 1])
        list.hide()
        assert.deepEqual(world.taken, [0, 0, 0])
    })
    it("closes with shutdown(), and opens in its usual place when the other one is closed", () => {
        openBoth()
        spoon.shutdown()
        assert.deepEqual(world.taken, [0, 0, 0])
        const closed = create({ rows: many(1) })
        create({ over: closed, rows: many(2) }).show()
        assert.deepEqual([world.canvases.size, world.native.frame.y], [1, 160])
        assert.throws(() => create({ over: {} }), /"over" must be a chooser/)
    })
})

describe("options for the behaviour", () => {
    it("wrap the highlight at both ends, also in the menu, and take the arrow keys only there", () => {
        const chooser = create({ rows: many(3), wrap: true, actions: () => ["x", "y"] }).show()
        assert.deepEqual([Boolean(world.keys.up), Boolean(world.keys.down)], [true, false])
        world.keys.up.pressed()
        assert.deepEqual([chooser.selected.label, world.keys.up, Boolean(world.keys.down)], ["row 2", undefined, true])
        world.keys.down.pressed()
        assert.equal(chooser.selected.label, "row 0")
        world.native.press("down")
        assert.deepEqual([world.keys.up, world.keys.down], [undefined, undefined])
        world.keys["cmd+k"].pressed()
        world.keys.up.pressed()
        assert.deepEqual([world.native.selectedRow, chooser.selected.label], [1, "row 1"])
        chooser.hide()
        assert.deepEqual(world.taken, [0, 0, 0])
    })
    it("leave the arrow keys alone without wrap, or with one row", () => {
        create({ rows: many(3) }).show()
        assert.equal(world.keys.up, undefined)
        create({ rows: many(1), wrap: true }).show()
        assert.equal(world.keys.up, undefined)
    })
    it("keep it open on Return without rows, also while they are on their way", () => {
        const dismissed = []
        const options = { onDismiss: () => dismissed.push(1), onPick: () => dismissed.push("pick") }
        for (const rows of [[], () => new Promise(() => {})]) {
            const chooser = create({ ...options, rows }).show()
            world.native.press("return")
            assert.deepEqual([chooser.isVisible, chooser.selected, dismissed], [true, null, []])
            chooser.hide()
        }
        const chooser = create({ ...options, rows: [] }).show()
        world.native.press("escape")
        assert.deepEqual([chooser.isVisible, dismissed], [false, [1]])
        create({ ...options, rows: [], stayOpenWhenEmpty: false }).show()
        world.native.press("return")
        assert.deepEqual(dismissed, [1, 1])
    })
    it("give the button of the actions another name and other keys, or none", () => {
        create({ rows: many(1), actions: () => ["x"], actionsButton: { label: "Mehr", keys: ["⌃", "J"], id: "mine" } }).show()
        assert.ok(world.texts.includes("Mehr") && !world.keys["cmd+k"])
        world.keys["ctrl+j"].pressed()
        assert.ok(world.texts.includes("x"))
        create({ rows: many(1), actions: () => ["x"], actionsButton: { keys: [] } }).show()
        assert.deepEqual(Object.keys(world.keys).sort(), ["pagedown", "pageup"])
    })
    it("scroll by the points that are given", () => {
        const top = () => world.canvas.elements.find((one) => one.text === "row 1").frame.y
        create({ rows: many(30), scrollSpeed: 3 }).show()
        const before = top()
        world.wheel(-2, 112 + 200, 112 + ROW_1)
        assert.equal(before - top(), 6)
    })
})

describe("the logo", () => {
    const images = () => world.canvas.elements.filter((one) => one.type === "image")

    it("is drawn in the header, also without a title", () => {
        create({ rows: many(1), logo: { app: "x" } }).show()
        const [logo] = images()
        // The header is 28 high at 48, so 16 begin at 54. It stands where the text of the field begins.
        assert.deepEqual(logo.frame, { x: 48 + 20, y: 54, w: 16, h: 16 })
        // The field is below the header: 28 lower than at 160.
        assert.equal(world.native.frame.y, 188)
    })
    it("that has no image leaves the title, and a bad one is named", () => {
        create({ rows: many(1), title: "T", logo: { nope: 1 } }).show()
        assert.deepEqual([images().length, world.texts.includes("T"), world.errors.length], [0, true, 1])
        assert.throws(() => create({ logo: "file.png" }), /"logo" must be/)
    })
})

describe("a mistake", () => {
    it("in a callback is named, and the rest goes on", () => {
        for (const name of ["hint", "chips", "footer", "onHighlight", "screen"]) {
            world.errors.length = 0
            const chooser = create({ rows: many(2), [name]: fail }).show()
            world.native.press("down")
            assert.equal(chooser.selected.label, "row 1", name)
            assert.deepEqual(world.errors, [`[RichChooser] ${name}: oh`])
            chooser.hide()
        }
    })
    it("in the rows gives an empty list", async () => {
        create({ rows: fail }).show()
        assert.ok(world.texts.includes("No results"))
        create({ rows: () => Promise.reject(new Error("late")) }).show()
        await settled()
        assert.ok(world.texts.includes("No results"))
        assert.deepEqual(world.errors, ["[RichChooser] rows: oh", "[RichChooser] rows: late"])
    })
    it("in a pick or a dismissal leaves nothing behind", () => {
        create({ rows: many(1), onPick: fail }).show()
        world.native.press("return")
        create({ rows: many(1), onDismiss: fail }).show()
        world.native.press("escape")
        assert.deepEqual([world.errors.length, world.taken], [2, [0, 0, 0]])
    })
    it("in an icon leaves out that icon", () => {
        create({ rows: [{ label: "a", icon: { nope: 1 } }, { label: "b", icon: { app: "x" } }] }).show()
        assert.equal(world.canvas.elements.filter((one) => one.type === "image").length, 1)
        assert.match(world.errors[0], /icon: an icon needs/)
    })
    it("in what a layer returns leaves out that layer", () => {
        create({ rows: many(1), layers: [function broken() { return [null] }, () => [{ button: "x" }]] }).show()
        assert.ok(world.texts.includes("row 0"))
        assert.deepEqual(world.errors, [
            '[RichChooser] layer 13 "broken": an element is not an object',
            "[RichChooser] layer 14: a button has no frame",
        ])
    })
    it("in the layout, the theme or another option throws before anything is taken", () => {
        assert.throws(() => create({ layout: "nope" }), /no layout "nope"/)
        assert.throws(() => create({ theme: "nope" }), /no theme "nope".*Amber, Violet, Graphite/)
        assert.throws(() => create({ look: "standard" }), /"look" is now two: "layout".*"theme"/)
        assert.throws(() => spoon.demo(/** @type {any} */ ("large")), /must be an object/)
        assert.deepEqual(world.taken, [0, 0, 0])
    })
    it("of Hammerspoon while opening gives back what was taken", () => {
        globalThis.hs.eventtap.addWatcher = fail
        const chooser = create({ rows: many(1) })
        assert.throws(() => chooser.show(), /oh/)
        assert.deepEqual([chooser.isVisible, world.taken], [false, [0, 0, 0]])
    })
    it("of closing it from a callback does not open it halfway", () => {
        for (const name of ["rows", "hint", "footer", "onHighlight"]) {
            const chooser = create({ rows: many(1), [name]: () => { chooser.hide(); return undefined } })
            chooser.show()
            assert.deepEqual([chooser.isVisible, world.native.isVisible, world.taken], [false, false, [0, 0, 0]], name)
        }
    })
    it("of asking again from a callback does not go on without end", () => {
        let asked = 0
        const chooser = create({ rows: () => { asked++; return many(2) }, onHighlight: () => chooser.refresh() })
        chooser.show()
        world.native.press("down")
        // Once to open, and once from the callback for each of the two highlights
        assert.deepEqual([chooser.selected.label, asked, world.errors], ["row 1", 3, []])
    })
    it("is named again the next time it is opened, but not on every draw", () => {
        const chooser = create({ rows: many(3), hint: fail }).show()
        world.native.press("down")
        assert.equal(world.errors.length, 1)
        chooser.hide().show()
        assert.equal(world.errors.length, 2)
    })
})

describe("any order of what a person does", () => {
    // A small generator, so that a failure can be repeated from its seed.
    const random = (seed) => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 }

    it("keeps the two highlights together, the highlighted row drawn, and all frames sound", async () => {
        for (let seed = 1; seed <= 60; seed++) {
            const next = random(seed)
            const pick = (list) => list[Math.floor(next() * list.length)]
            let size = 20
            const chooser = create({
                layout: pick(["standard", "compact"]),
                rows(text) {
                    const rows = Array.from({ length: Math.max(0, size - 5 * text.length) }, (_, index) => ({ label: `${text} ${index}`, section: `s${Math.floor(index / 4)}` }))
                    return next() < 0.3 ? Promise.resolve(rows) : rows
                },
                hint: (text) => `${text}!`, footer: { text: "x", buttons: [{ id: 1, label: "b" }] },
            }).show()
            const steps = {
                type: () => world.native.type("abcdef".slice(0, Math.floor(next() * 6))),
                set: () => chooser.setText("abcdef".slice(0, Math.floor(next() * 6))),
                tick: () => world.tick(),
                wait: () => settled(),
                down: () => world.native.press("down"),
                up: () => world.native.press("up"),
                page: () => pick([world.keys.pageup, world.keys.pagedown]).pressed(),
                tab: () => { world.keys.tab?.pressed() },
                refresh: () => { size = Math.floor(next() * 40); chooser.refresh() },
                move: () => world.mouse("mouseMove", next() * 800, next() * 700),
                select: () => chooser.select(Math.floor(next() * 50) - 5),
            }
            for (let step = 0; step < 40; step++) {
                const name = pick(Object.keys(steps))
                await steps[name]()
                const where = `seed ${seed}, step ${step}, ${name}`
                const label = chooser.selected?.label ?? null
                // Without rows the field has one that cannot be picked.
                assert.equal(world.native.items[world.native.selectedRow]?.text || null, label, where)
                if (label !== null) assert.ok(world.texts.includes(label), where)
                for (const { frame } of world.canvas.elements) if (frame) assert.ok([frame.x, frame.y, frame.w, frame.h].every(Number.isFinite) && frame.w >= 0, where)
                // Scrolling may take the highlighted row out of sight, so it comes after the look.
                if (next() < 0.3) world.wheel(Math.round(next() * 40 - 20), 500, 400), world.native.press("down"), world.native.press("up")
            }
            chooser.hide()
            assert.deepEqual([world.errors, world.taken], [[], [0, 0, 0]], `seed ${seed}`)
        }
    })
})
