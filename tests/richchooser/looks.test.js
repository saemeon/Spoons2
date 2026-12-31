"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { looks, resolve } = require("../../RichChooser.spoon2/lib/looks.js")

describe("looks", () => {
    it("extend each other, and take one set of colours or two", () => {
        const look = resolve({ extends: "compact", rowHeight: 99, colors: { text: "#111111" } }, "dark", ["hint"])
        assert.deepEqual([look.rowHeight, look.width, look.colors.text, look.colors.selection, look.layers.at(-1)], [99, 600, "#111111", "#04395E", "hint"])
    })
    it("keep the other sizes of a key cap", () => {
        assert.deepEqual(resolve({ keycap: { size: 20 } }, "dark").keycap, { size: 20, height: 18, gap: 3, padding: 5, radius: 4, color: "text", fill: "keycap", border: null, borderWidth: 1 })
    })
    it("take names of your own", () => { assert.equal(resolve({ mine: 5 }, "dark").mine, 5) })
    it("name an unknown look, and one that extends itself", () => {
        assert.throws(() => resolve("nope", "dark"), /no look "nope"/)
        const look = {}
        look.extends = look
        assert.throws(() => resolve(look, "dark"), /extends itself/)
    })
    it("give the menu their own sizes and colours, but for what it says itself", () => {
        const { menu } = resolve({ labelWeight: "bold", colors: { accent: "#123456" }, menu: { rowHeight: 50, colors: { background: "#654321" } } }, "dark")
        assert.deepEqual([menu.labelWeight, menu.colors.accent, menu.colors.background, menu.rowHeight, menu.fieldHeight], ["bold", "#123456", "#654321", 50, 0])
        assert.throws(() => resolve({ menu: { rowHeight: "9" } }, "dark"), /"rowHeight"/)
    })
    it("say where the menu goes, and change only what they name", () => {
        for (const name of Object.keys(looks)) {
            const { place, shift } = resolve(name, "dark").menu
            assert.deepEqual([place, shift.y], ["row", 0])
            // A fifth of the menu is over the edge of the panel.
            const { inset, menu: { width } } = resolve(name, "dark")
            assert.equal(shift.x - inset, width / 5, name)
        }
        assert.deepEqual(resolve({ menu: { shift: { x: -4 } } }, "dark").menu.shift, { x: -4, y: 0 })
        assert.equal(resolve({ menu: { place: "corner" } }, "dark").menu.place, "corner")
        assert.throws(() => resolve({ menu: { place: "left" } }, "dark"), /"menu.place" of a look must be one of: corner, row/)
        assert.throws(() => resolve({ menu: { shift: { x: "9" } } }, "dark"), /"menu.shift"/)
    })
    it("take a gradient for an area, but not for a text", () => {
        assert.deepEqual(resolve({ colors: { background: ["#111111", "#222222"] } }, "dark").colors.background, ["#111111", "#222222"])
        assert.throws(() => resolve({ colors: { text: ["#111111", "#222222"] } }, "dark"), /colour "text"/)
        assert.throws(() => resolve({ colors: { background: ["#111111"] } }, "dark"), /list of two or more/)
    })
    it("name a design or a place that cannot be", () => {
        assert.throws(() => resolve({ textDesign: "comic" }, "dark"), /"textDesign".*monospaced/)
        assert.throws(() => resolve({ top: 20 }, "dark"), /"top"/)
    })
    it("describe the rows, and keep the part that is not given", () => {
        const slots = [{ lines: [[{ text: "label", size: 12 }]] }]
        assert.deepEqual(resolve({ row: { slots } }, "dark").row.slots, slots)
        assert.equal(resolve({ row: { slots } }, "dark").row.behind.length, 2)
    })
    it("name a mistake in the rows", () => {
        const lines = { lines: [[{ text: "label", size: 12 }]] }
        const wrong = [
            [{ slots: [] }, /exactly one slot/],
            [{ slots: [lines, lines] }, /exactly one slot/],
            [{ slots: [lines, { colour: "x" }] }, /a mark needs one of: text, image, keys/],
            [{ slots: [lines, { text: "label", size: "big" }] }, /the size "big" of "text"/],
            [{ slots: [lines, { text: "label", size: 12, colour: "dim" }] }, /"colour" is not known/],
            [{ slots: [lines, { first: [{ keys: "keys", when: "chosen" }] }] }, /no state "chosen"/],
            [{ behind: [{ when: "selected" }] }, /needs "fill" or "line"/],
        ]
        for (const [row, message] of wrong) assert.throws(() => resolve({ row }, "dark"), message)
    })
    it("name a mistake in the footer, the field and a button", () => {
        const input = { input: true }
        const wrong = [
            [{ footer: { slots: [{ buttons: "buttons" }] } }, /"footer" of a look: exactly one slot must have "lines"/],
            [{ footer: { slots: [{ lines: [[{ buttons: "buttons" }]] }] } }, /"footer" of a look: a mark needs one of: text, image, keys, badge$/],
            [{ footer: { floating: "yes" } }, /"footer.floating" of a look must be true or false/],
            [{ field: { slots: [{ buttons: "buttons" }, input] } }, /"field" of a look: buttons can only be at the right/],
            [{ field: { slots: [{ lines: [[]] }] } }, /exactly one slot must have "input"/],
            [{ row: { slots: [{ lines: [[]] }, { buttons: "buttons" }] } }, /"row" of a look: a mark needs one of/],
            [{ button: { size: "big" } }, /"button.size"/],
            [{ button: { hover: 3 } }, /"button.hover"/],
        ]
        for (const [look, message] of wrong) assert.throws(() => resolve(look, "dark"), message)
    })
    it("name what has the wrong type", () => {
        assert.throws(() => resolve({ rowHeight: "24" }, "dark"), /"rowHeight" of a look must be a number/)
        assert.throws(() => resolve({ width: NaN }, "dark"), /"width"/)
        assert.throws(() => resolve({ rowHeight: 0 }, "dark"), /"rowHeight"/)
        assert.throws(() => resolve({ keycap: { gap: "x" } }, "dark"), /"keycap.gap"/)
        assert.throws(() => resolve({ colors: { text: null } }, "dark"), /colour "text"/)
        assert.throws(() => resolve({ layers: "panel" }, "dark"), /"layers"/)
    })
})

describe("the look standard", () => {
    // The contrast of WCAG: 4.5 is what small text needs.
    const light = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)
        .map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
        .reduce((sum, v, n) => sum + v * [0.2126, 0.7152, 0.0722][n], 0)
    const contrast = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05)

    it("is easy to read, and its menu has the same outline", () => {
        assert.equal(Math.round(contrast("#FFFFFF", "#000000")), 21)
        for (const appearance of /** @type {const} */ (["dark", "light"])) {
            const { colors, menu } = resolve("standard", appearance)
            for (const text of ["text", "dim", "match"]) assert.ok(contrast(colors[text], colors.background) >= 4.5, `${appearance}: ${text}`)
            for (const text of ["text", "selectedDim", "selectedMatch"]) assert.ok(contrast(colors[text], colors.selection) >= 4.5, `${appearance}: ${text} on the highlight`)
            for (const text of ["text", "dim"]) assert.ok(contrast(colors[text], menu.colors.selection) >= 4.5, `${appearance}: ${text} on the highlight of the menu`)
            assert.deepEqual([menu.colors.border, menu.borderWidth], [colors.border, 1.5])
        }
    })
    it("is not what vivid builds on, which can be read as well", () => {
        for (const appearance of /** @type {const} */ (["dark", "light"])) {
            const { colors } = resolve("vivid", appearance)
            assert.notEqual(colors.background, resolve("standard", appearance).colors.background)
            for (const text of ["selectedText", "selectedDim"]) assert.ok(contrast(colors[text], colors.selection) >= 4.5, `${appearance}: ${text}`)
        }
    })
})
