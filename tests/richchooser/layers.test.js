"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const geometry = require("../../RichChooser.spoon2/lib/geometry.js")
const { compose, onRows } = require("../../RichChooser.spoon2/lib/layers/index.js")
const { runs } = require("../../RichChooser.spoon2/lib/layers/texts.js")
const { resolve } = require("../../RichChooser.spoon2/lib/looks.js")
const { layouts } = require("../../RichChooser.spoon2/lib/layouts.js")
const { themes } = require("../../RichChooser.spoon2/lib/drawing/themes.js")
const { LOOK, ROWS } = require("./look.js")

/** A letter is 10 wide. */
function draw(more, look) {
    const state = { text: "", rows: ROWS, selected: 0, scroll: 0, hovered: -1, footer: {}, title: "T", empty: "none", placeholder: "", hint: "", chips: [], ...more }
    const failed = []
    const guard = (part, run, fallback) => { try { return run() } catch (error) { failed.push(`${part}: ${error.message}`); return fallback } }
    const context = { geometry: geometry.measure(state, look), state, look, width: (text) => text.length * 10, image: (icon) => icon === "none" ? null : "image" }
    return { ...compose(context, guard), failed }
}
const only = (...layers) => ({ ...LOOK, iconSize: 0, layers })
const drawn = (elements) => elements.filter((one) => one.action !== "clip" && one.type !== "resetClip")

describe("compose", () => {
    it("draws in the order of the look, with the list cut off at its edges", () => {
        const mine = onRows((row) => row.label === "b", ({ frame }) => [{ type: "circle", frame }])
        const { elements } = draw({}, only("header", mine, "footer"))
        assert.deepEqual(elements.slice(0, 4).map(({ type, action }) => [type, action]), [["text", undefined], ["rectangle", "clip"], ["circle", undefined], ["resetClip", undefined]])
    })
    it("leaves out a layer that fails, names it, and draws the others", () => {
        const bad = onRows(() => true, () => { throw new Error("oh") })
        const { elements, failed } = draw({}, only("header", "nope", bad, function mine() {}, "footer"))
        assert.equal(failed.length, 3)
        assert.match(failed[0], /^layer "nope": there is none of that name/)
        assert.equal(failed[1], "layer 3: oh")
        assert.match(failed[2], /^layer 4 "mine": it returned no list/)
        assert.deepEqual(elements.map((one) => one.type), ["text", "rectangle"])
    })
})

describe("the panel", () => {
    it("has the border and the shadow of the look, and a black shadow without them", () => {
        const one = ({ colors = {}, ...layout } = {}) => draw({}, resolve({ layout: { layers: ["panel"], ...layout }, theme: { colors } }, "dark")).elements[0]
        const own = one({ borderWidth: 1.5, shadow: 30, shadowDrop: 0, colors: { border: "#FF9500", shadow: "#FF950080" } })
        assert.deepEqual([own.strokeColor, own.strokeWidth, own.shadow], ["#FF9500", 1.5, { blurRadius: 30, color: "#FF950080", offset: { x: 0, y: 0 } }])
        assert.deepEqual([one({}).strokeWidth, one({}).shadow.color], [1, "#00000066"])
    })
})

describe("settings of the look", () => {
    it("reach the search box and the key caps", () => {
        const radii = (look, ...layers) => fills(draw({ rows: [{ label: "a", keys: ["b"] }] }, { ...only(...layers), ...look }).elements).map((one) => one.roundedRectRadii)
        assert.deepEqual(radii({ fieldRadius: 9 }, "fieldBox"), [9])
        assert.ok(radii({ keycap: { ...LOOK.keycap, radius: 7 } }, "rows").includes(7))
    })
    it("give all texts but those of the field another design, and measure them with it", () => {
        const measured = []
        const state = { text: "x", rows: [{ label: "ab", positions: [0], accessory: "c", section: "s" }], selected: 0, scroll: 0, hovered: -1, footer: { text: "f", buttons: [{ id: 1, label: "g" }] }, title: "T", hint: "h", chips: [] }
        const look = { ...only("header", "hint", "headings", "rows", "footer"), textDesign: "monospaced" }
        const width = (text, font) => { measured.push([text, font.textDesign]); return text.length * 10 }
        const { elements } = compose({ geometry: geometry.measure(state, look), state, look, width, image: () => null }, (_, run) => run())
        const designs = Object.fromEntries(texts(elements).map((one) => [one.text, one.textDesign]))
        assert.deepEqual(designs, { T: "monospaced", h: undefined, s: "monospaced", a: "monospaced", b: "monospaced", c: "monospaced", f: "monospaced", g: "monospaced" })
        assert.deepEqual(measured.filter(([text, design]) => !["x", "xh", "h"].includes(text) && !design), [])
    })
    it("draw a list of colours as a gradient", () => {
        const colors = { ...LOOK.colors, selection: ["#111111", "#222222"] }
        const [one] = fills(draw({}, { ...only("rows"), colors }).elements)
        assert.deepEqual([one.fillGradient, one.fillGradientColors, one.fillColor], ["linear", ["#111111", "#222222"], undefined])
    })
})

describe("the field's layers", () => {
    it("put the rest of a completion right behind the text, or nothing without room", () => {
        assert.equal(draw({ text: "ab", hint: "cd" }, only("hint")).elements[0].frame.x, 10 + LOOK.fieldPadding + 20)
        assert.deepEqual(draw({ text: "a".repeat(18), hint: "cd" }, only("hint")).elements, [])
    })
    it("put it where it is once it is taken, when two letters stand closer together", () => {
        const look = only("hint")
        const state = { text: "T", rows: [], selected: 0, scroll: 0, hovered: -1, title: "", hint: "o", chips: [] }
        const width = (text) => ({ T: 11, o: 10, To: 19 })[text]
        const { elements } = compose({ geometry: geometry.measure(state, look), state, look, width, image: () => null }, (_, run) => run())
        assert.equal(elements[0].frame.x, 10 + LOOK.fieldPadding + 9)
    })
    it("tint a part of the text, and leave out one that is not there", () => {
        const { elements } = draw({ text: "abcd", chips: [{ from: 1, to: 3 }, { from: 2, to: 9 }, { from: 3, to: 3 }] }, only("chips"))
        // Two letters after one letter, with 3 more on each side
        assert.deepEqual(elements.map(({ frame }) => [frame.x, frame.w]), [[10 + LOOK.fieldPadding + 10 - 3, 26]])
        assert.deepEqual(draw({ text: "a".repeat(40), chips: [{ from: 0, to: 3 }] }, only("chips")).elements, [])
    })
    it("show the placeholder only while nothing is typed", () => {
        assert.equal(draw({ placeholder: "p" }, only("placeholder")).elements.length, 1)
        assert.equal(draw({ placeholder: "p", text: "a" }, only("placeholder")).elements.length, 0)
    })
})

const texts = (elements) => elements.filter((one) => one.type === "text")
const fills = (elements) => drawn(elements).filter((one) => one.type === "rectangle")

describe("the rows", () => {
    const labels = (row) => texts(draw({ rows: [row] }, only("rows")).elements).map((one) => [one.text, one.frame.w])

    it("draw a single matched letter, and cut a label only where the row ends", () => {
        assert.deepEqual(labels({ label: "Show", positions: [0] }), [["S", 11], ["how", 31]])
        // The row is 192 wide, less 10 on each side and 10 before the end; 10 are taken by the first letter
        assert.deepEqual(labels({ label: `S${"x".repeat(30)}`, positions: [0] }).at(-1), ["x".repeat(30), 152])
    })
    it("draw a text of several lines on one line", () => {
        const { elements } = draw({ rows: [{ label: "a\nb", description: "c\r\n\td" }] }, only("rows"))
        assert.deepEqual(texts(elements).map((one) => one.text), ["a b", "c   d"])
    })
    it("measure a text as it is drawn", () => {
        const measured = []
        const context = { geometry: {}, state: {}, look: { layers: [({ width }) => { width("a\nb", {}); return [] }] }, width: (text) => measured.push(text), image: () => null }
        compose(context, (_, run) => run())
        assert.deepEqual(measured, ["a b"])
    })
    it("end a label before the keys", () => {
        // Two caps of 20 and a gap of 3, so 43 less than the 162 above
        assert.deepEqual(labels({ label: "x".repeat(30), keys: ["a", "b"] }).at(-1), ["x".repeat(30), 119])
    })
    it("mark the first row of a section, but draw no line above the first of the list", () => {
        const { elements } = draw({ selected: -1 }, { ...only("rows"), headingHeight: 0, row: layouts.compact.row })
        assert.equal(fills(elements).length, 1)
        assert.deepEqual(texts(elements).map((one) => one.text), ["one", "a", "b", "two", "c", "d"])
    })
    it("draw the highlight above the hover, not both", () => {
        assert.equal(fills(draw({ hovered: 0 }, only("rows")).elements).length, 1)
        assert.equal(fills(draw({ hovered: 1 }, only("rows")).elements).length, 2)
    })
    it("leave out an icon that has no image", () => {
        const { elements } = draw({ rows: [{ label: "a", icon: "none" }, { label: "b", icon: "x" }] }, { ...only("rows"), iconSize: 20 })
        assert.equal(elements.filter((one) => one.type === "image").length, 1)
        assert.deepEqual(texts(elements).map((one) => one.frame.x), [54, 54]) // 14 to the row, 10 inside, 20 and 10 for the icon
    })
    it("put lines one below the other, centred, and leave out an empty one", () => {
        const row = { behind: [], slots: [{ lines: [[{ text: "label", size: 10 }], [{ text: "description", size: 5 }]] }] }
        const y = (one) => texts(draw({ rows: [one] }, { ...only("rows"), row }).elements).map(({ frame }) => frame.y)
        // The first row is from 85 to 115. Lines of 12 and 6 are 18 high, so they begin at 91.
        assert.deepEqual(y({ label: "a", description: "b" }), [91, 103])
        assert.deepEqual(y({ label: "a" }), [94])
    })
    it("take functions for a value and a state, and keep a mistake to its slot", () => {
        const row = {
            behind: [{ when: (one) => one.label === "b", fill: "#123456" }],
            slots: [{ text: () => { throw new Error("oh") }, size: 10 }, { lines: [[{ text: (one) => `<${one.label}>`, size: 10 }]] }],
        }
        const { elements, failed } = draw({}, { ...only("rows"), row })
        assert.deepEqual(texts(elements).map((one) => one.text), ["<a>", "<b>", "<c>"])
        assert.equal(fills(elements).length, 1)
        assert.deepEqual([...new Set(failed)], ["row: oh"])
    })
    it("move the scrollbar from the top to the bottom", () => {
        const bar = (scroll) => drawn(draw({ scroll }, only("scrollbar")).elements)[0].frame
        // The list is 100 high at 80 and shows 100 of 160, so the bar is 62.5 high
        assert.deepEqual([bar(0).y, bar(0).h], [82, 62.5])
        assert.equal(bar(60).y + bar(60).h, 178)
    })
    it("end the scrollbar above a footer that floats over the list", () => {
        const look = { ...only("scrollbar"), footer: { ...LOOK.footer, floating: true } }
        const bar = (scroll) => drawn(draw({ scroll, footer: { text: "a" } }, look).elements)[0].frame
        const last = bar(1000)
        // The footer is 25 high at 151, so the bar has from 82 to 149.
        assert.equal(bar(0).y, 82)
        assert.equal(last.y + last.h, 149)
    })
})

describe("the footer", () => {
    it("reports its buttons, from right to left, without overlap", () => {
        const { buttons, elements } = draw({ footer: { buttons: [{ id: "open", label: "Open" }, { id: 0, label: "More", keys: ["K"] }] } }, only("footer"))
        assert.deepEqual(buttons.map((one) => one.id), [0, "open"])
        assert.ok(buttons[1].frame.x + buttons[1].frame.w <= buttons[0].frame.x)
        assert.ok(elements.every((one) => !("button" in one)))
    })
})

describe("the header", () => {
    const header = (more, slots) => draw(more, { ...only("header"), ...slots ? { header: { slots } } : {} })
    it("has the logo above the text of the field, and the title in the middle of the whole panel", () => {
        const { elements } = header({ title: "Title", logo: "x" })
        // The panel is from 10 to 210; the logo of 16 is in the middle of 20. The title of 50 is around 110.
        assert.deepEqual(elements.map(({ type, frame }) => [type, frame.x, frame.y]), [["image", 30, 12], ["text", 85, 12]])
    })
    it("begins a title on a whole point, since between two its letters are blurred", () => {
        // The gap makes it 15 wide: its middle is that of the panel at 102.5
        const { elements } = header({ title: "T" }, [{ lines: [[{ text: "title", size: 10, gap: 5 }]], align: "center" }])
        assert.equal(elements[0].frame.x, 103 + 5)
    })
    it("keeps a long title off the logo, and cuts it at the other end", () => {
        const [, title] = header({ title: "a title that is too long", logo: "x" }).elements
        assert.deepEqual([title.frame.x, title.frame.w], [54, 190 - 54])
    })
    it("can have its parts in another order", () => {
        const { elements } = header({ title: "T", logo: "x" }, [{ lines: [[{ text: "title", size: 10 }]] }, { image: "logo", size: 10 }])
        assert.deepEqual(elements.map(({ type, frame }) => [type, frame.x]), [["image", 180], ["text", 30]])
    })
    it("needs settings that make sense", () => {
        assert.throws(() => resolve({ layout: { header: { slots: [{ lines: [], align: "middle" }] } } }, "dark"), /"header" of a layout: "align"/)
        assert.throws(() => resolve({ layout: { header: { slots: [{ lines: [] }, { buttons: "x" }] } } }, "dark"), /"header" of a layout: a mark needs one of/)
    })
})

describe("a mark", () => {
    it("is made once for each draw, also beside the field", () => {
        const measured = []
        const look = { ...LOOK, field: { slots: [{ input: true }, { buttons: "buttons" }] }, layers: ["fieldSlots", "chips", "placeholder", "hint", "rows"] }
        const state = { text: "x", rows: [{ label: "a", keys: ["K"] }], selected: 0, scroll: 0, hovered: -1, placeholder: "p", hint: "h", title: "", chips: [], fieldButtons: [{ id: 1, label: "Add" }] }
        const width = (text) => { measured.push(text); return text.length * 10 }
        compose({ geometry: geometry.measure(state, look), state, look, width, image: () => "image" }, (_, run) => run())
        assert.deepEqual(["Add", "K", "a"].map((text) => measured.filter((one) => one === text).length), [1, 1, 1])
    })
    it("draws a short text at the left of the label too", () => {
        const row = { behind: [], slots: [{ text: "nr", size: 12, gap: 6 }, { lines: [[{ text: "label", size: 14 }]] }] }
        const { elements } = draw({ rows: [{ label: "a", nr: "7" }] }, { ...only("rows"), row })
        // The row begins at 14 and has a padding of 10
        assert.deepEqual(texts(elements).map((one) => [one.text, one.frame.x]), [["7", 24], ["a", 40]])
    })
    it("cuts a text at the right that is wider than its row, at the beginning of the row", () => {
        const { elements } = draw({ rows: [{ label: "", accessory: "x".repeat(40) }] }, only("rows"))
        const [text] = texts(elements)
        assert.deepEqual([text.frame.x, text.frame.x + text.frame.w], [14, 196])
    })
})

describe("slots of the footer and the field", () => {
    const round = { ...LOOK.button, height: 20, radius: 99, fill: "chip", iconSize: 12 }

    it("draw a logo, a title and round buttons in a floating footer", () => {
        const footer = { ...LOOK.footer, floating: true, radius: 99, slots: [{ image: "logo", size: 10, gap: 5 }, { lines: [[{ text: "title", size: 10 }]] }, { buttons: "buttons" }] }
        const { elements, buttons, failed } = draw({ logo: "x", footer: { buttons: [{ id: 1, icon: "a" }, { id: 2, icon: "b" }] } }, { ...only("footer"), footer, button: round })
        assert.deepEqual(failed, [])
        // The footer is from 14 to 206 and 25 high at 151. Buttons of 24 end 4 before its edge, 6 apart.
        assert.deepEqual(buttons, [{ id: 2, frame: { x: 178, y: 153.5, w: 24, h: 20 } }, { id: 1, frame: { x: 148, y: 153.5, w: 24, h: 20 } }])
        assert.deepEqual(fills(elements).map((one) => one.roundedRectRadii), [12.5, 10, 10])
        // The logo begins after 4 and 10, the title 10 and 5 behind it; an icon is in the middle of its button
        assert.deepEqual(elements.filter((one) => one.type === "image").map(({ frame }) => frame.x), [28, 184, 154])
        assert.deepEqual(texts(elements).map((one) => [one.text, one.frame.x]), [["T", 43]])
    })
    it("move the text of the field, and all that is drawn behind it", () => {
        const look = { ...LOOK, button: round, field: { slots: [{ image: "logo", size: 16, gap: 8 }, { input: true }, { buttons: "buttons", gap: 6 }] } }
        const more = { logo: "x", placeholder: "p", chips: [{ from: 0, to: 1 }], fieldButtons: [{ id: "plus", icon: "a" }] }
        const { elements, buttons } = draw(more, { ...look, layers: ["fieldSlots", "placeholder"] })
        // 10 + 20 for the logo, then 16 and 8. The button is from 182 to 206; 6 and the 16 of the native field before it.
        assert.deepEqual(elements.at(-1)?.frame.x, 54)
        assert.equal(elements.at(-1)?.frame.w, 182 - 6 - 16 - 54)
        assert.deepEqual(buttons.map(({ id, frame }) => [id, frame.x, frame.w]), [["plus", 182, 24]])
        assert.equal(elements.filter((one) => one.type === "image").length, 2)
    })
    it("show an icon, a label and keys in one button", () => {
        const { elements } = draw({ footer: { buttons: [{ id: 1, icon: "a", label: "Go", keys: ["K"] }] } }, only("footer"))
        const left = elements.find((one) => one.type === "rectangle" && one.frame.h === 17).frame.x
        assert.deepEqual([elements.find((one) => one.type === "image").frame.x - left, texts(elements).find((one) => one.text === "Go").frame.x - left], [6, 28])
    })
})

describe("a button without a label", () => {
    it("has one gap between its icon and its keys", () => {
        const { buttons } = draw({ footer: { buttons: [{ id: 1, icon: "a", keys: ["K"] }] } }, only("footer"))
        // 6, the icon of 16, a gap of 6, a key cap of 20, and 6
        assert.equal(buttons[0].frame.w, 54)
    })
})

describe("shapes", () => {
    it("split a label into matched and other letters", () => {
        assert.deepEqual(runs("Safari", [0, 1, 5]), [{ text: "Sa", matched: true }, { text: "far", matched: false }, { text: "i", matched: true }])
        assert.deepEqual(runs("", [0]), [])
        assert.deepEqual(runs("ab"), [{ text: "ab", matched: false }])
    })
    it("never cut an emoji or an accent off its letter", () => {
        assert.deepEqual(runs("a👨‍👩‍👧b", [1]), [{ text: "a", matched: false }, { text: "👨‍👩‍👧", matched: true }, { text: "b", matched: false }])
        assert.deepEqual(runs("e\u0301x", [0]), [{ text: "e\u0301", matched: true }, { text: "x", matched: false }])
    })
})

describe("the theme Amber", () => {
    it("writes the matched letters, the description and a row that is not enabled in colours for its highlight", () => {
        const look = resolve({}, "dark")
        const { text, match, dim, selectedDim, selectedMatch } = look.colors
        const colorsOf = (rows) => texts(draw({ rows, title: "" }, look).elements).map((one) => [one.text, one.textColor])
        const rows = ["ab", "cd"].map((label) => ({ label, positions: [0], description: "e" }))
        assert.deepEqual(colorsOf(rows), [["a", selectedMatch], ["b", text], ["e", selectedDim], ["c", match], ["d", text], ["e", dim]])
        assert.deepEqual(colorsOf([{ label: "f", enabled: false }]), [["f", selectedDim]])
    })
})

describe("the colours for the highlight", () => {
    const rows = ["a", "b"].map((label) => ({ label, keys: ["K"] }))
    const colorsOf = (look) => texts(draw({ rows, title: "" }, look).elements).map((one) => one.textColor)
    it("work in every layout, also on key caps, and only for the highlighted row", () => {
        const look = resolve({ layout: "compact", theme: { colors: { text: "#111111", selectedText: "#222222" } } }, "dark")
        assert.deepEqual(colorsOf(look), ["#222222", "#222222", "#111111", "#111111"])
    })
    it("are those of the other rows when a theme has none", () => {
        assert.deepEqual(colorsOf(resolve({ layout: "compact", theme: { colors: { text: "#111111" } } }, "dark")), Array(4).fill("#111111"))
    })
})

describe("the layout spacious in Violet", () => {
    it("writes on its strong highlight in a colour of its own", () => {
        const look = resolve({ layout: "spacious", theme: "Violet" }, "light")
        const rows = ["a", "b"].map((label) => ({ label, description: "d", accessory: "c" }))
        const all = texts(draw({ rows, title: "" }, look).elements).map((one) => [one.text, one.textColor])
        const { text, dim, selectedText, selectedDim } = look.colors
        assert.deepEqual(all, [["c", selectedDim], ["a", selectedText], ["d", selectedDim], ["c", dim], ["b", text], ["d", dim]])
    })
    it("dims the label of a row that is not enabled, also on the highlight", () => {
        const look = resolve({ layout: "spacious", theme: "Violet" }, "light")
        const rows = ["a", "b"].map((label) => ({ label, enabled: false }))
        assert.deepEqual(texts(draw({ rows, title: "" }, look).elements).map((one) => one.textColor), [look.colors.selectedDim, look.colors.dim])
    })
})

describe("each layout in each theme", () => {
    for (const layout of Object.keys(layouts)) for (const theme of Object.keys(themes)) for (const appearance of /** @type {const} */ (["light", "dark"])) {
        it(`${layout} draws in ${theme}, ${appearance}, with sound colours`, () => {
            const { elements, failed } = draw({ text: "a", hint: "b", chips: [{ from: 0, to: 1 }], hovered: 1 }, resolve({ layout, theme }, appearance))
            assert.deepEqual(failed, [])
            const colors = elements.flatMap((one) => [one.fillColor, one.strokeColor, one.textColor]).filter((color) => color !== undefined)
            assert.ok(colors.length > 5 && colors.every((color) => /^#[0-9A-F]{6}([0-9A-F]{2})?$/i.test(color)))
        })
    }
})
