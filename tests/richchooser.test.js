"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const geometry = require("../RichChooser.spoon2/lib/geometry.js")
const { compose, onRows, runs } = require("../RichChooser.spoon2/lib/layers.js")
const { resolve, looks } = require("../RichChooser.spoon2/lib/looks.js")
const { create, rest } = require("../RichChooser.spoon2/lib/chooser.js")

// Small round numbers, so that the expected values can be worked out by hand.
const LOOK = { ...resolve({}, "dark"), margin: 10, width: 200, headerHeight: 20, fieldHeight: 50, listHeight: 100, listPadding: 5, rowHeight: 30, headingHeight: 15, inset: 4, footerHeight: 25 }
const ROWS = [{ label: "a", section: "one" }, { label: "b", section: "one" }, { label: "c", section: "two" }, { label: "d", section: "two" }]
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
})

const context = (more, look = LOOK) => { const s = state(more); return { geometry: geometry.measure(s, look), state: s, look, width: (text) => text.length * 10, image: () => null } }

describe("layers", () => {
    it("draw in the order of the look, with those of the list cut off at its edges", () => {
        const mine = onRows((row) => row.label === "b", ({ frame }) => [{ type: "circle", frame }])
        const { elements } = compose(context({}, { ...LOOK, layers: ["title", mine, "footer"] }))
        assert.deepEqual(elements.slice(0, 4).map(({ type, action }) => [type, action]), [["text", undefined], ["rectangle", "clip"], ["circle", undefined], ["resetClip", undefined]])
    })
    it("puts the rest of a completion right behind the text, and nothing when there is no room", () => {
        const look = { ...LOOK, layers: ["hint"] }
        assert.equal(compose(context({ text: "ab", hint: "cd" }, look)).elements[0].frame.x, 10 + look.fieldPadding + 20)
        assert.deepEqual(compose(context({ text: "a".repeat(18), hint: "cd" }, look)).elements, [])
    })
    it("reports the buttons of the footer", () => {
        const { buttons, elements } = compose(context({ footer: { buttons: [{ id: "open", label: "Open" }, { id: "more", label: "More", keys: ["K"] }] } }, { ...LOOK, layers: ["footer"] }))
        assert.deepEqual(buttons.map((one) => one.id).sort(), ["more", "open"])
        assert.ok(elements.every((one) => !("button" in one)))
    })
    it("split a label into matched and other letters", () => {
        assert.deepEqual(runs("Safari", [0, 1, 5]), [{ text: "Sa", matched: true }, { text: "far", matched: false }, { text: "i", matched: true }])
    })
    it("draw a single matched letter, and cut a label only where the row ends", () => {
        const look = { ...LOOK, iconSize: 0, layers: ["labels"] }
        const shown = (label) => compose(context({ rows: [{ label, positions: [0] }] }, look)).elements.filter((one) => one.type === "text").map((one) => [one.text, one.frame.w])
        assert.deepEqual(shown("Show"), [["S", 11], ["how", 31]])
        // The row is 192 wide, less 10 on each side and 10 before the end; 10 are taken by the first letter
        assert.deepEqual(shown("S" + "x".repeat(30)).at(-1), ["x".repeat(30), 152])
    })
    it("name an unknown layer", () => {
        assert.throws(() => compose(context({}, { ...LOOK, layers: ["nope"] })), /no layer "nope"/)
    })
    it("all looks draw in both appearances", () => {
        for (const name of Object.keys(looks)) for (const appearance of /** @type {const} */ (["light", "dark"])) {
            const { elements } = compose(context({ text: "a", hint: "b", chips: [{ from: 0, to: 1 }] }, resolve(name, appearance)))
            const colors = elements.flatMap((one) => [one.fillColor, one.strokeColor, one.textColor].filter((color, index) => index === 0 ? one.type === "rectangle" && one.action !== "clip" : color !== undefined))
            assert.ok(colors.every((color) => /^#[0-9A-F]{6,8}$/i.test(color)), `${name} ${appearance}`)
        }
    })
})

describe("looks", () => {
    it("extend each other, and take one set of colours or two", () => {
        const look = resolve({ extends: "vscode", rowHeight: 99, colors: { text: "#111111" } }, "dark", ["hint"])
        assert.deepEqual([look.rowHeight, look.width, look.colors.text, look.colors.selection, look.layers.at(-1)], [99, 600, "#111111", "#04395E", "hint"])
    })
    it("name an unknown look", () => { assert.throws(() => resolve("nope", "dark"), /no look "nope"/) })
})

describe("a completion", () => {
    it("is what is left of it, whatever the capitals", () => {
        assert.equal(rest("sa", "Safari"), "fari")
        assert.equal(rest("sa", "Notes"), "")
        assert.equal(rest("", "Safari"), "")
        assert.equal(rest("sa", undefined), "")
    })
})

describe("a chooser", () => {
    /** @type {any} */ let native
    /** @type {any[]} */ let elements
    /** @type {Record<string, any>} */ let keys
    /** @type {any} */ let mouse
    /** @type {any} */ let wheel
    let tapsLeft = 0
    beforeEach(() => {
        keys = {}
        tapsLeft = 0
        let selected = 0
        native = {
            isVisible: false, frame: { h: 55 }, choices: () => [], query: "",
            setChoices(fn) { this.choices = fn }, refreshChoices() { this.items = this.choices(); selected = 0 },
            get selectedRow() { return selected }, set selectedRow(to) { selected = to; this.onSelectionChange(to) },
            show() { this.isVisible = true }, hide() { if (this.isVisible) { this.isVisible = false; this.onHide() } },
            select(index) { this.hide(); this.onSelect(this.choices()[index]) },
            type(text) { this.query = text; this.refreshChoices(); this.onQueryChange(text) },
        }
        const canvas = new Proxy({}, { get: (_, name) => (...args) => {
            if (name === "replaceElements") elements = args[0]
            if (name === "mouseCallback") mouse = args[0]
            if (name === "minimumTextSize") return { w: args[1].length * 10 }
            if (name === "frame") return { x: 0, y: 0 }
            return canvas
        } })
        Object.assign(globalThis, { HSImage: class {}, HSRect: class {}, HSColor: { rgb() {}, hex() {} } })
        globalThis.hs = /** @type {any} */ ({
            chooser: { create: () => native }, canvas: { create: () => canvas, windowLevels: { floating: 3 } }, hostinfo: { interfaceStyle: () => "dark" },
            screen: { main: () => ({ frame: { x: 0, y: 0, w: 1000, h: 800 } }) },
            hotkey: { bind: (_, key, pressed) => (keys[key] = { pressed, enabled: true, enable() { this.enabled = true }, disable() { this.enabled = false }, destroy() { delete keys[key] } }) },
            eventtap: { bindHotkey: (_, key, pressed) => (keys[key] = { pressed, key }), removeHotkey: ({ key }) => { delete keys[key] }, eventTypes: { scrollWheel: 22 }, currentModifiers: () => ["cmd", "capslock"], addWatcher: (_, fn) => { wheel = fn; tapsLeft++; return { start() {} } }, removeWatcher() { tapsLeft-- } },
        })
    })
    afterEach(() => { for (const name of ["hs", "HSImage", "HSRect", "HSColor"]) delete globalThis[name] })
    const labels = () => elements.filter((one) => one.type === "text").map((one) => one.text)
    const many = (count) => Array.from({ length: count }, (_, index) => ({ label: `row ${index}` }))

    it("draws the rows for the text, and picks the highlighted one", () => {
        const picked = []
        create({ rows: (text) => [{ label: `${text}1` }, { label: `${text}2` }], onPick: (row, modifiers) => picked.push(row.label, modifiers) }).show()
        native.type("x")
        assert.ok(labels().includes("x2"))
        native.select(1)
        assert.deepEqual(picked, ["x2", ["cmd"]])
    })
    it("drops an answer to an older text", async () => {
        const answers = {}
        create({ rows: (text) => new Promise((done) => { answers[text] = done }) }).show()
        native.type("a")
        native.type("ab")
        answers.ab([{ label: "new" }])
        await null
        answers.a([{ label: "old" }])
        await null
        await null
        assert.ok(labels().includes("new") && !labels().includes("old"))
    })
    it("takes a completion with tab, which is free without one", () => {
        const chooser = create({ rows: many(2), hint: () => "Safari" }).show()
        assert.equal(keys.tab.enabled, false)
        native.type("sa")
        assert.equal(keys.tab.enabled, true)
        keys.tab.pressed()
        assert.deepEqual([chooser.text, native.query, keys.tab.enabled], ["safari", "safari", false])
    })
    it("moves by a page, and stops at the ends", () => {
        const chooser = create({ rows: many(30) }).show()
        keys.pagedown.pressed()
        assert.equal(chooser.selected.label, "row 9") // 400 / 40, less one
        for (let n = 0; n < 5; n++) keys.pagedown.pressed()
        assert.equal(chooser.selected.label, "row 29")
        assert.ok(labels().includes("row 29"))
    })
    it("scrolls with the wheel without moving the highlight", () => {
        const chooser = create({ rows: many(30) }).show()
        wheel({ location: { x: 100, y: 200 }, scrollingDeltaY: -200 })
        assert.ok(!labels().includes("row 0") && labels().includes("row 10"))
        assert.equal(chooser.selected.label, "row 0")
        wheel({ location: { x: 900, y: 200 }, scrollingDeltaY: 200 })
        assert.ok(!labels().includes("row 0"))
    })
    it("picks a row by a click that begins and ends on it", () => {
        const picked = []
        create({ rows: many(3), onPick: (row) => picked.push(row.label) }).show()
        // margin 48, field 54, padding 6: row 1 is from 148 to 188
        mouse(null, "mouseDown", "_canvas", 100, 150)
        mouse(null, "mouseUp", "_canvas", 100, 200)
        assert.deepEqual(picked, [])
        mouse(null, "mouseDown", "_canvas", 100, 150)
        mouse(null, "mouseUp", "_canvas", 100, 180)
        assert.deepEqual(picked, ["row 1"])
    })
    it("tells a dismissal from being closed, and leaves nothing behind", () => {
        let dismissed = 0
        const chooser = create({ rows: many(1), onDismiss: () => dismissed++ }).show()
        chooser.hide()
        assert.equal(dismissed, 0)
        chooser.show()
        native.hide()
        native.onSelect(null)
        assert.equal(dismissed, 1)
        assert.deepEqual([Object.keys(keys), tapsLeft], [[], 0])
    })
})
