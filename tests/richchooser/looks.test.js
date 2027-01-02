"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { resolve } = require("../../RichChooser.spoon2/lib/looks.js")
const { layouts } = require("../../RichChooser.spoon2/lib/layouts.js")
const { themes } = require("../../RichChooser.spoon2/lib/drawing/themes.js")

/** Only a layout. */
const sized = (layout) => resolve({ layout }, "dark")
/** Only colours, over those of Graphite. */
const painted = (colors) => resolve({ theme: { colors } }, "dark").colors

describe("a layout", () => {
    it("extends another", () => {
        const look = resolve({ layout: { extends: "compact", rowHeight: 99 }, layers: ["hint"] }, "dark")
        assert.deepEqual([look.rowHeight, look.width, look.layers.at(-1)], [99, 600, "hint"])
    })
    it("keeps the other sizes of a key cap", () => {
        assert.deepEqual(sized({ keycap: { size: 20 } }).keycap, { size: 20, height: 18, gap: 3, padding: 5, radius: 4, color: "text", fill: "keycap", border: null, borderWidth: 1 })
    })
    it("takes names of your own", () => { assert.equal(sized({ mine: 5 }).mine, 5) })
    it("that is unknown, extends itself or has colours is named", () => {
        assert.throws(() => sized("nope"), /no layout "nope".*standard, plain, spacious, large, compact/)
        const layout = {}
        layout.extends = layout
        assert.throws(() => sized(layout), /a layout extends itself/)
        for (const one of [{ colors: { text: "#111111" } }, { menu: { colors: {} } }]) assert.throws(() => sized(one), /no "colors".*"theme"/)
    })
    it("gives the menu its sizes, but for what that says itself", () => {
        const { menu } = sized({ labelWeight: "bold", menu: { rowHeight: 50 } })
        assert.deepEqual([menu.labelWeight, menu.rowHeight, menu.fieldHeight], ["bold", 50, 0])
        assert.throws(() => sized({ menu: { rowHeight: "9" } }), /"rowHeight"/)
    })
    it("say where the menu goes, and change only what they name", () => {
        for (const name of Object.keys(layouts)) {
            const { place, shift } = sized(name).menu
            assert.deepEqual([place, shift.y], ["row", 0])
            // 20 points of the menu are over the edge of the panel.
            assert.equal(shift.x - sized(name).inset, 20, name)
        }
        assert.deepEqual(sized({ menu: { shift: { x: -4 } } }).menu.shift, { x: -4, y: 0 })
        assert.equal(sized({ menu: { place: "corner" } }).menu.place, "corner")
        assert.throws(() => sized({ menu: { place: "left" } }), /"menu.place" of a layout must be one of: corner, row/)
        assert.throws(() => sized({ menu: { shift: { x: "9" } } }), /"menu.shift"/)
    })
    it("take a gradient for an area, but not for a text", () => {
        assert.deepEqual(painted({ background: ["#111111", "#222222"] }).background, ["#111111", "#222222"])
        assert.throws(() => painted({ text: ["#111111", "#222222"] }), /colour "text"/)
        assert.throws(() => painted({ background: ["#111111"] }), /list of two or more/)
    })
    it("name a design or a place that cannot be", () => {
        assert.throws(() => sized({ textDesign: "comic" }), /"textDesign".*monospaced/)
        assert.throws(() => sized({ top: 20 }), /"top"/)
    })
    it("describe the rows, and keep the part that is not given", () => {
        const slots = [{ lines: [[{ text: "label", size: 12 }]] }]
        assert.deepEqual(sized({ row: { slots } }).row.slots, slots)
        assert.equal(sized({ row: { slots } }).row.behind.length, 2)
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
        for (const [row, message] of wrong) assert.throws(() => sized({ row }), message)
    })
    it("name a mistake in the footer, the field and a button", () => {
        const input = { input: true }
        const wrong = [
            [{ footer: { slots: [{ buttons: "buttons" }] } }, /"footer" of a layout: exactly one slot must have "lines"/],
            [{ footer: { slots: [{ lines: [[{ buttons: "buttons" }]] }] } }, /"footer" of a layout: a mark needs one of: text, image, keys, badge, checkbox$/],
            [{ footer: { floating: "yes" } }, /"footer.floating" of a layout must be true or false/],
            [{ field: { slots: [{ buttons: "buttons" }, input] } }, /"field" of a layout: buttons can only be at the right/],
            [{ field: { slots: [{ lines: [[]] }] } }, /exactly one slot must have "input"/],
            [{ row: { slots: [{ lines: [[]] }, { buttons: "buttons" }] } }, /"row" of a layout: a mark needs one of/],
            [{ button: { size: "big" } }, /"button.size"/],
            [{ button: { hover: 3 } }, /"button.hover"/],
        ]
        for (const [look, message] of wrong) assert.throws(() => sized(look), message)
    })
    it("name what has the wrong type", () => {
        assert.throws(() => sized({ rowHeight: "24" }), /"rowHeight" of a layout must be a number/)
        assert.throws(() => sized({ width: NaN }), /"width"/)
        assert.throws(() => sized({ rowHeight: 0 }), /"rowHeight"/)
        assert.throws(() => sized({ keycap: { gap: "x" } }), /"keycap.gap"/)
        assert.throws(() => painted({ text: null }), /colour "text"/)
        assert.throws(() => sized({ layers: "panel" }), /"layers"/)
    })
})

describe("a theme", () => {
    it("is Amber when none is given, in every layout", () => {
        for (const layout of Object.keys(layouts)) assert.equal(sized(layout).colors.background, "#1F1B18", layout)
    })
    it("changes no size, and a layout no colour", () => {
        const at = (layout, theme) => resolve({ layout, theme }, "dark")
        const sizes = ({ menu, ...look }) => ({ ...look, colors: null, menu: { ...menu, colors: null } })
        assert.deepEqual(sizes(at("compact", "violet")), sizes(at("compact", "Amber")))
        const [compact, large] = [at("compact", "Violet"), at("large", "Violet")]
        assert.deepEqual([large.colors, large.menu.colors], [compact.colors, compact.menu.colors])
    })
    it("extends another, and takes one set of colours or two", () => {
        const at = (theme, appearance) => resolve({ theme }, appearance).colors
        const one = { extends: "Violet", colors: { text: "#111111" } }
        assert.deepEqual([at(one, "dark").text, at(one, "light").text, at(one, "dark").selection], ["#111111", "#111111", "#5A54A6"])
        const two = { extends: "Violet", colors: { dark: { text: "#111111" } } }
        assert.deepEqual([at(two, "dark").text, at(two, "light").text], ["#111111", "#1D1D1F"])
        // Without one it begins with Graphite.
        assert.equal(at({ colors: {} }, "dark").background, "#1C1C1F")
    })
    it("can be one for dark and one for light, also in what another extends", () => {
        const pair = { dark: "Amber", light: "Graphite" }
        for (const theme of [pair, { extends: pair, colors: {} }]) {
            assert.deepEqual(["dark", "light"].map((one) => resolve({ theme }, /** @type {any} */ (one)).colors.background), ["#1F1B18", "#FBFBFC"])
        }
        assert.throws(() => resolve({ theme: { dark: "Amber" } }, "dark"), /{ dark, light }/)
    })
    it("gives the menu its colours, but for what that says itself", () => {
        const { menu } = resolve({ theme: { colors: { accent: "#123456" }, menu: { colors: { background: "#654321" } } } }, "dark")
        assert.deepEqual([menu.colors.accent, menu.colors.background], ["#123456", "#654321"])
    })
    it("that has a size or extends itself is named", () => {
        assert.throws(() => resolve({ theme: { width: 5 } }, "dark"), /not "width".*"layout"/)
        assert.throws(() => resolve({ theme: { menu: { rowHeight: 5 } } }, "dark"), /not "rowHeight"/)
        const theme = {}
        theme.extends = theme
        assert.throws(() => resolve({ theme }, "dark"), /a theme extends itself/)
        const pair = { dark: theme, light: theme }
        theme.extends = pair
        assert.throws(() => resolve({ theme: pair }, "dark"), /a theme extends itself/)
    })
    it("of your own has a name, once it is added", () => {
        themes.Mine = { extends: "Graphite", colors: { text: "#111111" } }
        try { assert.equal(resolve({ theme: "Mine" }, "dark").colors.text, "#111111") } finally { delete themes.Mine }
    })
})

describe("the themes of our own", () => {
    // The contrast of WCAG: 4.5 is what small text needs.
    const light = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)
        .map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
        .reduce((sum, v, n) => sum + v * [0.2126, 0.7152, 0.0722][n], 0)
    const contrast = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05)

    it("are easy to read, and the menu of Amber has the same outline", () => {
        assert.equal(Math.round(contrast("#FFFFFF", "#000000")), 21)
        for (const appearance of /** @type {const} */ (["dark", "light"])) {
            const { colors, menu } = resolve({}, appearance)
            for (const text of ["text", "dim", "match"]) assert.ok(contrast(colors[text], colors.background) >= 4.5, `${appearance}: ${text}`)
            for (const text of ["text", "selectedDim", "selectedMatch"]) assert.ok(contrast(colors[text], colors.selection) >= 4.5, `${appearance}: ${text} on the highlight`)
            for (const text of ["text", "dim"]) assert.ok(contrast(colors[text], menu.colors.selection) >= 4.5, `${appearance}: ${text} on the highlight of the menu`)
            assert.deepEqual([menu.colors.border, menu.borderWidth], [colors.border, 1.5])
        }
    })
    it("can be read on the highlight, in the panel and in its menu", () => {
        // What is seen of a highlight that lets the ground through.
        const over = (color, ground) => {
            const at = (hex, from) => parseInt(hex.slice(from, from + 2) || "FF", 16)
            const part = at(color, 7) / 255
            return `#${[1, 3, 5].map((from) => Math.round(at(color, from) * part + at(ground, from) * (1 - part)).toString(16).padStart(2, "0")).join("")}`
        }
        assert.equal(over("#FFFFFF80", "#000000"), "#808080")
        for (const theme of Object.keys(themes)) for (const appearance of /** @type {const} */ (["dark", "light"])) {
            const look = resolve({ theme }, appearance)
            for (const [where, colors] of Object.entries({ panel: look.colors, menu: look.menu.colors })) {
                const ground = over(colors.selection, colors.background)
                for (const [name, color] of [["text", colors.selectedText ?? colors.text], ["dim", colors.selectedDim ?? colors.dim], ["match", colors.selectedMatch ?? colors.match]]) {
                    assert.ok(contrast(color, ground) >= 4, `${theme}, ${appearance}, ${where}: ${name} has ${contrast(color, ground).toFixed(1)}`)
                }
            }
        }
    })
})
