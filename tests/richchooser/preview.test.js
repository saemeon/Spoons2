// An SVG of the panel as it is on the screen, made inside Hammerspoon.

"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const { install } = require("./fake-hs.js")
const spoon = require("../../RichChooser.spoon2/init.js")
const { resolve } = require("../../RichChooser.spoon2/lib/looks.js")

describe("an SVG inside Hammerspoon", () => {
    /** @type {ReturnType<typeof install>} */
    let world
    /** @type {any[]} */
    let encoded
    beforeEach(() => {
        world = install()
        encoded = []
        // What an image shows stands in its address.
        const toDataURL = function (type) { encoded.push(this); return `data:image/${type};${encoded.length}` }
        const { HSImage, hs } = /** @type {any} */ (globalThis)
        HSImage.prototype.toDataURL = toDataURL
        const { create } = hs.canvas
        hs.canvas.create = (frame) => { const canvas = /** @type {any} */ (create(frame)); const { imageFromCanvas } = canvas; canvas.imageFromCanvas = () => Object.assign(imageFromCanvas(), { toDataURL }); return canvas }
    })
    afterEach(() => { spoon.shutdown(); world.remove() })

    it("shows the rows of the demo, and the text in the field with its completion", () => {
        assert.ok(spoon.svg({ appearance: "dark" }).includes("Search for apps and commands…"))
        const typed = spoon.svg({ text: "saf", appearance: "dark" })
        assert.ok(typed.includes(">saf</text>") && typed.includes(">ari</text>") && !typed.includes("Notes"))
    })
    it("has plain icons, and with realIcons copies in ordinary colours, and symbols in the colour of the text", () => {
        const one = (icon, more) => spoon.svg({ rows: [{ label: "a", icon }], logo: null, appearance: "light", ...more })
        assert.ok(!one({ app: "com.example.first" }).includes("data:"))
        assert.ok(one({ app: "com.example.first" }, { realIcons: true }).includes("data:image/png;1"))
        assert.deepEqual([encoded[0].copied, encoded[0].size.w], [true, 128])
        one({ symbol: "star.first" }, { realIcons: true })
        assert.equal(encoded[1].of[1].fillColor, resolve({}, "light").colors.text)
        assert.ok(!one({ app: "none" }, { realIcons: true }).includes("data:"), "a plain one where macOS has none")
    })
    it("makes the data of an icon once, and a symbol again for another colour", () => {
        const draw = (appearance) => spoon.svg({ rows: ["a", { label: "b", icon: { symbol: "star.second" } }], logo: null, appearance, realIcons: true })
        for (const appearance of ["light", "light", "dark", "dark"]) draw(appearance)
        assert.equal(encoded.length, 2)
    })
    it("leaves nothing behind, takes nothing, and leaves an open chooser alone", () => {
        const told = []
        const chooser = spoon.create({ rows: ["mine"] }).show()
        const before = [...world.taken, world.bound, world.natives.length, world.canvas.elements]
        spoon.svg({ layout: "spacious", theme: "Violet", realIcons: true, shadow: true, onHighlight: () => told.push("highlight"), onPick: () => told.push("pick"), onDismiss: () => told.push("dismiss") })
        assert.deepEqual([...world.taken, world.bound, world.natives.length, world.canvas.elements], before)
        assert.deepEqual([told, chooser.isVisible, world.errors], [[], true, []])
    })
    it("throws for a mistake", () => {
        assert.throws(() => spoon.svg({ nope: 1 }), /no option "nope"/)
        assert.throws(() => spoon.svg({ text: 5 }), /"text" must be/)
        assert.throws(() => spoon.svg({ rows: () => Promise.resolve([]) }), /cannot wait/)
        assert.throws(() => spoon.svg(/** @type {any} */ ("large")), /RichChooser/)
    })
})
