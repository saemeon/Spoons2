"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const { install } = require("./fake-hs.js")
const spoon = require("../../RichChooser.spoon2/init.js")
const { resolve } = require("../../RichChooser.spoon2/lib/looks.js")

const image = (...given) => /** @type {any} */ (spoon.picture(...given))
const textsOf = (picture) => picture.of.filter((one) => one.type === "text").map((one) => one.text)

describe("a picture", () => {
    /** @type {ReturnType<typeof install>} */
    let world
    beforeEach(() => { world = install() })
    afterEach(() => { spoon.shutdown(); world.remove() })

    it("is as large as the panel and its shadow", () => {
        const layout = { extends: "plain", width: 300, fieldHeight: 50, rowHeight: 30, listPadding: 5, shadow: 10, shadowDrop: 4 }
        // 14 on each side; the field, two rows and the padding of the list: 50 + 2 * 30 + 2 * 5
        assert.deepEqual(image({ layout, rows: ["a", "b"], footer: null, title: "", actions: null }).size, { w: 328, h: 148 })
    })
    it("shows the rows of the demo, and the text in the field with its completion", () => {
        assert.ok(textsOf(image()).includes("Search for apps and commands…"))
        const typed = textsOf(image({ text: "saf" }))
        assert.ok(typed.includes("saf") && typed.includes("ari") && !typed.includes("Notes"))
    })
    it("takes the appearance, or that of macOS", () => {
        const grounds = (picture) => picture.of.map((one) => one.fillColor)
        assert.ok(grounds(image({ appearance: "light" })).includes("#FBF7F1"))
        assert.ok(grounds(image()).includes("#1F1B18"))
    })
    it("has copies of the icons, which are drawn anew in ordinary colours, and symbols in the colour of the text", () => {
        const icons = (icon) => image({ rows: [{ label: "a", icon }], logo: null }).of.filter((one) => one.type === "image").map((one) => one.image)
        const [copy] = icons({ app: "com.example" })
        assert.deepEqual([copy.copied, copy.size.w, copy.size.h], [true, 128, 64])
        // The highlighted row of Amber, in dark; and one that is not highlighted, in light while macOS is dark.
        assert.equal(icons({ symbol: "star" })[0].of[1].fillColor, resolve({}, "dark").colors.text)
        const light = image({ appearance: "light", rows: ["a", { label: "b", icon: { symbol: "star" } }], logo: null })
        assert.equal(light.of.find((one) => one.type === "image").image.of[1].fillColor, resolve({}, "light").colors.text)
    })
    it("leaves nothing behind, takes nothing, and leaves an open chooser alone", () => {
        const told = []
        const chooser = spoon.create({ rows: ["mine"] }).show()
        const before = [...world.taken, world.bound, world.natives.length, world.canvas.elements]
        image({ layout: "spacious", theme: "Violet", onHighlight: () => told.push("highlight"), onPick: () => told.push("pick"), onDismiss: () => told.push("dismiss") })
        assert.deepEqual([...world.taken, world.bound, world.natives.length, world.canvas.elements], before)
        assert.deepEqual([told, chooser.isVisible, world.errors], [[], true, []])
    })
    it("throws for a mistake, and is null when there can be none", () => {
        assert.throws(() => image({ layout: "nope" }), /no layout "nope"/)
        assert.throws(() => image({ nope: 1 }), /no option "nope"/)
        assert.throws(() => image({ text: 5 }), /"text" must be/)
        assert.throws(() => image({ rows: () => Promise.resolve([]) }), /cannot wait/)
        assert.deepEqual(world.taken, [0, 0, 0])
        world.blind = true
        assert.equal(image(), null)
    })
})
