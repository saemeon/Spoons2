// Rows with a checkbox: how it is drawn in each layout, and what Return and a click do.

"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const { install } = require("./fake-hs.js")
const spoon = require("../../RichChooser.spoon2/init.js")
const { createModel } = require("../../RichChooser.spoon2/lib/model.js")
const { compose } = require("../../RichChooser.spoon2/lib/layers/index.js")
const { resolve } = require("../../RichChooser.spoon2/lib/looks.js")
const { layouts } = require("../../RichChooser.spoon2/lib/layouts.js")

/** The elements of a panel with these rows. A mistake in a part throws. */
function draw(rows, look) {
    const model = createModel(look)
    model.setRows(rows)
    return compose({ geometry: model.places, state: model.state, look, width: (text) => text.length * 10, image: () => null }, (_, run) => run()).elements
}
const ticks = (elements) => elements.filter(({ type }) => type === "segments")
const textAt = (elements, text) => elements.find((one) => one.text === text).frame

describe("a checkbox", () => {
    it("is in front of a row in every layout that is a list, and has a tick only when it is checked", () => {
        for (const name of Object.keys(layouts).filter((one) => one !== "grid")) {
            const look = resolve({ layout: name }, "dark")
            const plain = draw([{ label: "x" }, { label: "y" }], look)
            const boxed = draw([{ label: "x", checked: true }, { label: "y", checked: false }], look)
            assert.equal(ticks(plain).length, 0, name)
            assert.equal(ticks(boxed).length, 1, name)
            assert.equal(boxed.length, plain.length + 3, `${name}: two boxes and a tick`)
            const room = name === "compact" ? 14 + 8 : 18 + 12
            for (const label of ["x", "y"]) assert.equal(textAt(boxed, label).x - textAt(plain, label).x, room, name)
        }
    })
    it("is in the corner of a tile, which stays as it is", () => {
        const look = resolve({ layout: "grid" }, "dark")
        const plain = draw([{ label: "x" }], look)
        const boxed = draw([{ label: "x", checked: false }], look)
        assert.equal(textAt(boxed, "x").x, textAt(plain, "x").x)
        // The tile begins at 56, and the line is drawn on the half point.
        assert.ok(boxed.some(({ type, frame }) => type === "rectangle" && frame.x === 62.5 && frame.w === 17))
    })
    it("is only on a row that says so and can be picked", () => {
        const look = resolve({ layout: "large" }, "dark")
        const count = (row) => draw([row], look).length - draw([{ ...row, checked: undefined }], look).length
        assert.deepEqual([{ label: "x", checked: false }, { label: "x", checked: true, enabled: false }, { label: "x", checked: "yes" }].map(count), [1, 0, 0])
    })
    it("has the colours of the highlight on the highlighted row, unless that lets the ground through", () => {
        const fills = (theme) => ticks(draw([{ label: "x", checked: true }, { label: "y", checked: true }], resolve({ layout: "large", theme }, "dark"))).map(({ fillColor }) => fillColor)
        assert.deepEqual([fills("Violet"), fills("Graphite")], [["#5A54A6", "#2A2A31"], ["#1C1C1F", "#1C1C1F"]])
    })
    it("goes where a layout puts it, and only there", () => {
        const layout = { extends: "large", row: { slots: [{ lines: [[{ text: "label", size: "labelSize" }]] }, { checkbox: "done", gap: 10 }] } }
        const look = resolve({ layout }, "dark")
        const elements = draw([{ label: "x", checked: true, done: true }], look)
        const [tick] = ticks(elements)
        assert.equal(ticks(elements).length, 1)
        assert.ok(tick.coordinates.every(({ x }) => x > 600))
    })
})

describe("a chooser with checkboxes", () => {
    /** @type {ReturnType<typeof install>} */
    let world
    beforeEach(() => { world = install() })
    afterEach(() => { spoon.shutdown(); world.remove() })

    /** A list of cities that keeps its ticks. */
    function cities(more = {}) {
        const said = []
        const rows = ["Rome", "Oslo", "Lima"].map((label) => ({ label, checked: false }))
        const chooser = spoon.create({
            rows: (text) => rows.filter(({ label }) => label.toLowerCase().includes(text)),
            onCheck: (row, checked) => { row.checked = checked; said.push([row.label, checked]) },
            onPick: (row, modifiers) => said.push(["picked", row.label, modifiers]), onDismiss: () => said.push("closed"), ...more,
        }).show()
        const ticked = () => rows.filter(({ checked }) => checked).map(({ label }) => label)
        return { chooser, said, ticked, rows }
    }
    const withoutModifiers = () => { world.modifiers = [] }

    it("ticks with Return and takes the tick off again, and stays open on that row", () => {
        withoutModifiers()
        const { chooser, said, ticked } = cities()
        world.native.press("down")
        world.native.press("return")
        assert.deepEqual([ticked(), chooser.isVisible, chooser.selected.label], [["Oslo"], true, "Oslo"])
        assert.equal(world.canvas.elements.filter(({ type }) => type === "segments").length, 1)
        world.native.press("return")
        assert.deepEqual([ticked(), said], [[], [["Oslo", true], ["Oslo", false]]])
    })
    it("keeps ticks while one types, and picks with a modifier", () => {
        withoutModifiers()
        const { chooser, said } = cities()
        world.native.press("return")
        world.native.type("li")
        world.native.press("return")
        world.modifiers = ["cmd"]
        world.native.press("return")
        assert.deepEqual([said, chooser.isVisible], [[["Rome", true], ["Lima", true], ["picked", "Lima", ["cmd"]]], false])
    })
    it("ticks the row that is clicked", () => {
        withoutModifiers()
        const { ticked } = cities()
        // Row 1 of the standard layout is from 148 to 188.
        world.click(100, 160)
        assert.deepEqual(ticked(), ["Oslo"])
    })
    it("asks for the rows once when the callback has done so already, and stands a callback that closes it", () => {
        withoutModifiers()
        let asked = 0
        const { chooser } = cities({ rows: () => { asked++; return [{ label: "x", checked: false }] }, onCheck: () => chooser.refresh() })
        world.native.press("return")
        assert.equal(asked, 2)
        const other = cities({ onCheck: () => other.chooser.hide() })
        world.native.press("return")
        assert.equal(other.chooser.isVisible, false)
    })
    it("has no checkbox in the menu of actions, whose entries run as always", () => {
        withoutModifiers()
        const ran = []
        cities({ actions: () => [{ id: "copy", label: "Copy", checked: true }], onAction: (id) => ran.push(id) })
        const boxes = () => world.canvas.elements.filter(({ type, frame }) => type === "rectangle" && frame.w === 17).length
        const before = boxes()
        world.keys["cmd+k"].pressed()
        assert.equal(boxes(), before)
        world.native.press("return")
        assert.deepEqual(ran, ["copy"])
    })
})
