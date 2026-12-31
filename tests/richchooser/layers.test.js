"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const geometry = require("../../RichChooser.spoon2/lib/geometry.js")
const { compose, onRows } = require("../../RichChooser.spoon2/lib/layers/index.js")
const { runs, caps } = require("../../RichChooser.spoon2/lib/layers/shapes.js")
const { resolve, looks } = require("../../RichChooser.spoon2/lib/looks.js")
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
        const { elements } = draw({}, only("title", mine, "footer"))
        assert.deepEqual(elements.slice(0, 4).map(({ type, action }) => [type, action]), [["text", undefined], ["rectangle", "clip"], ["circle", undefined], ["resetClip", undefined]])
    })
    it("leaves out a layer that fails, names it, and draws the others", () => {
        const bad = onRows(() => true, () => { throw new Error("oh") })
        const { elements, failed } = draw({}, only("title", "nope", bad, function mine() {}, "footer"))
        assert.equal(failed.length, 3)
        assert.match(failed[0], /^layer "nope": there is none of that name/)
        assert.equal(failed[1], "layer 3: oh")
        assert.match(failed[2], /^layer 4 "mine": it returned no list/)
        assert.deepEqual(elements.map((one) => one.type), ["text", "rectangle"])
    })
})

describe("the field's layers", () => {
    it("put the rest of a completion right behind the text, or nothing without room", () => {
        assert.equal(draw({ text: "ab", hint: "cd" }, only("hint")).elements[0].frame.x, 10 + LOOK.fieldPadding + 20)
        assert.deepEqual(draw({ text: "a".repeat(18), hint: "cd" }, only("hint")).elements, [])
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

describe("the list's layers", () => {
    const labels = (row) => drawn(draw({ rows: [row] }, only("labels")).elements).map((one) => [one.text, one.frame.w])

    it("draw a single matched letter, and cut a label only where the row ends", () => {
        assert.deepEqual(labels({ label: "Show", positions: [0] }), [["S", 11], ["how", 31]])
        // The row is 192 wide, less 10 on each side and 10 before the end; 10 are taken by the first letter
        assert.deepEqual(labels({ label: `S${"x".repeat(30)}`, positions: [0] }).at(-1), ["x".repeat(30), 152])
    })
    it("draw a text of several lines on one line", () => {
        const { elements } = draw({ rows: [{ label: "a\nb", description: "c\r\n\td" }] }, only("labels"))
        assert.deepEqual(drawn(elements).map((one) => one.text), ["a b", "c   d"])
    })
    it("measure a text as it is drawn", () => {
        const measured = []
        const context = { geometry: {}, state: {}, look: { layers: [({ width }) => { width("a\nb", {}); return [] }] }, width: (text) => measured.push(text), image: () => null }
        compose(context, (_, run) => run())
        assert.deepEqual(measured, ["a b"])
    })
    it("end a label before the keys", () => {
        // Two caps of 20 and a gap of 3, so 43 less than the 162 above
        assert.deepEqual(labels({ label: "x".repeat(30), keys: ["a", "b"] }), [["x".repeat(30), 119]])
    })
    it("mark the first row of a section, but draw no line above the first of the list", () => {
        const look = { ...only("separators", "sectionNames"), headingHeight: 0, sectionNames: true }
        const elements = drawn(draw({}, look).elements)
        assert.deepEqual(elements.filter((one) => one.type === "rectangle").length, 1)
        assert.deepEqual(elements.filter((one) => one.type === "text").map((one) => one.text), ["one", "two"])
    })
    it("draw the highlight above the hover, not both", () => {
        assert.equal(drawn(draw({ hovered: 0 }, only("hover", "selection")).elements).length, 1)
        assert.equal(drawn(draw({ hovered: 1 }, only("hover", "selection")).elements).length, 2)
    })
    it("leave out an icon that has no image", () => {
        assert.equal(drawn(draw({ rows: [{ label: "a", icon: "none" }, { label: "b", icon: "x" }] }, only("icons")).elements).length, 1)
    })
    it("move the scrollbar from the top to the bottom", () => {
        const bar = (scroll) => drawn(draw({ scroll }, only("scrollbar")).elements)[0].frame
        // The list is 100 high at 80 and shows 100 of 160, so the bar is 62.5 high
        assert.deepEqual([bar(0).y, bar(0).h], [82, 62.5])
        assert.equal(bar(60).y + bar(60).h, 178)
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
    it("begin key caps where the first one is", () => {
        const context = { look: LOOK, width: (text) => text.length * 10 }
        assert.equal(caps(["a", "b"], 100, { y: 0, h: 30 }, context).left, 57)
        assert.equal(caps([], 100, { y: 0, h: 30 }, context).left, 100)
    })
})

describe("all looks", () => {
    for (const name of Object.keys(looks)) for (const appearance of /** @type {const} */ (["light", "dark"])) {
        it(`${name} draws in ${appearance}, with sound colours`, () => {
            const { elements, failed } = draw({ text: "a", hint: "b", chips: [{ from: 0, to: 1 }], hovered: 1 }, resolve(name, appearance))
            assert.deepEqual(failed, [])
            const colors = elements.flatMap((one) => [one.fillColor, one.strokeColor, one.textColor]).filter((color) => color !== undefined)
            assert.ok(colors.length > 10 && colors.every((color) => /^#[0-9A-F]{6}([0-9A-F]{2})?$/i.test(color)))
        })
    }
})
