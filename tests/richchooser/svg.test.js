// The SVG is made without Hammerspoon, so there is no `hs` here.

"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { draw, width } = require("../../RichChooser.spoon2/lib/svg.js")
const { resolve } = require("../../RichChooser.spoon2/lib/looks.js")
const { layouts } = require("../../RichChooser.spoon2/lib/layouts.js")

const PLAIN = { extends: "plain", width: 300, fieldHeight: 50, rowHeight: 30, listPadding: 5 }
const count = (text, one) => text.split(one).length - 1

describe("an SVG", () => {
    it("is as large as the panel and a point around it, and needs no Hammerspoon", () => {
        assert.equal(typeof /** @type {any} */ (globalThis).hs, "undefined")
        // The field, two rows and the padding of the list: 50 + 2 * 30 + 2 * 5, and 1 on each side
        assert.match(draw({ layout: PLAIN, rows: ["a", "b"] }), /^<svg [^>]*viewBox="0 0 302 122" width="302" height="122"/)
    })
    it("measures as macOS's font does", () => {
        // From SFNS.ttf: "1" has 0.4639 of the font size at 17 points, and a text at 24 points is 0.902 as wide.
        assert.ok(Math.abs(width("11", { textSize: 10 }) - 9.28) < 0.05)
        assert.ok(Math.abs(width("11", { textSize: 24 }) - 20.08) < 0.1)
        // Not in the table.
        assert.equal(width("😀", { textSize: 10 }), 10)
    })
    it("has light and dark in one file, or the one that is asked for", () => {
        const both = draw({ rows: ["a"] })
        for (const appearance of ["light", "dark"]) assert.ok(both.includes(`<g class="${appearance}">`) && both.includes(resolve({}, appearance).colors.text))
        const light = draw({ rows: ["a"], appearance: "light" })
        assert.ok(!light.includes('class="dark"') && !light.includes("prefers-color-scheme"))
    })
    it("shows its steps one after the other, and the last one without movement", () => {
        const film = draw({ rows: (text) => [`row ${text}`], appearance: "dark", steps: [{ text: "a" }, { text: "b", seconds: 3 }] })
        assert.ok(film.includes("row a") && film.includes("row b"))
        assert.match(film, /@keyframes s0\{0%\{opacity:1\}25%\{opacity:0\}\}/)
        assert.match(film, /@keyframes s1\{0%\{opacity:0\}25%\{opacity:1\}\}/)
        assert.match(film, /\.s0\{animation:none;opacity:0\}\.s1\{animation:none;opacity:1\}/)
        assert.ok(!draw({ rows: ["a"] }).includes("@keyframes s0"))
    })
    it("draws an icon once and uses it again, and a plain one without a drawing", () => {
        const rows = ["a", "b"].map((label) => ({ label, icon: { symbol: "star" } }))
        const drawn = draw({ rows, appearance: "dark", drawing: () => ({ path: "M0 0L16 16Z", size: 16 }) })
        assert.deepEqual([count(drawn, "M0 0L16 16Z"), count(drawn, "<use ")], [1, 2])
        assert.ok(!draw({ rows, appearance: "dark" }).includes("<use "))
        assert.equal(count(draw({ rows, appearance: "dark", drawing: () => ({ text: "😀" }) }), ">😀</text>"), 2)
    })
    it("has a tile with a letter for an app, and the key that is pressed next below the panel", () => {
        const tile = (icon) => draw({ rows: [{ label: "row", icon }], appearance: "dark" })
        assert.match(tile({ app: "com.example.Mail" }), /fill="hsl\(\d+ 52% 48%\)".*>M<\/text>/)
        assert.match(tile({ file: "/Applications/Notes.app" }), />N<\/text>/)
        // The panel is 92 high with one row, and the key takes 34.
        const pressed = draw({ layout: PLAIN, rows: ["a"], steps: [{}, { press: "↩" }] })
        assert.match(pressed, /viewBox="0 0 302 126"/)
        assert.equal(count(pressed, ">↩</text>"), 2, "in light and dark")
    })
    it("has the shadow that is asked for, with room for it and leaves the panel its colour", () => {
        const layout = { ...PLAIN, shadow: 10, shadowDrop: 4 }
        const given = { layout, rows: ["a", "b"], appearance: "dark", theme: { dark: "Graphite", light: "Graphite" } }
        // 10 and 4 on each side of 300 x 120
        const text = draw({ ...given, shadow: true })
        assert.match(text, /viewBox="0 0 328 148"/)
        // Behind the panel, which has no filter: that would change its colour in WebKit.
        assert.match(text, /<feGaussianBlur stdDeviation="5"\/>/)
        assert.match(text, /<rect x="14" y="18" width="300" height="120" [^>]*filter="url\(#f\d+\)" fill="#000000" fill-opacity="0.4"\/><rect x="14" y="14" width="300" height="120" (?![^>]*filter)[^>]*>/)
        assert.ok(!draw(given).includes("filter"))
    })
    it("takes an image for an icon, once in the file, and tells the colour of a symbol", () => {
        const asked = []
        const drawing = (icon, color) => { asked.push([icon.symbol, color]); return { image: "data:image/png;base64,AAAA" } }
        const text = draw({ rows: ["a", "b"].map((label) => ({ label, icon: { symbol: "star" } })), appearance: "light", drawing })
        assert.deepEqual([count(text, "data:image/png;base64,AAAA"), count(text, "<use ")], [1, 2])
        assert.deepEqual(asked.at(-1), ["star", resolve({}, "light").colors.text])
    })
    it("draws a panel over the list below it, at the row it is for and past its right edge", () => {
        const given = { layout: PLAIN, appearance: "dark" }
        const below = { text: "no", rows: ["Notes", "North"], selected: 1 }
        const both = draw({ ...given, rows: ["Open", "Copy"], over: below })
        assert.ok(["Notes", "North", "Open", "Copy", ">no<"].every((text) => both.includes(text)))
        // Its right edge is 28 points past that of the list, which is 302 wide, less the inset of 8 and the line of 1 that is counted already.
        assert.match(both, /viewBox="0 0 322 /)
        const at = (text) => both.indexOf(`>${text}<`)
        assert.ok(at("Notes") < at("Open"), "the panel is drawn after the list")
        assert.ok(!draw({ ...given, rows: ["Open"] }).includes("Notes"))
        assert.throws(() => draw({ ...given, rows: ["Open"], over: "a" }), /"over" must be: object/)
        assert.throws(() => draw({ ...given, rows: ["Open"], over: { rowz: [] } }), /no option "rowz"/)
    })
    it("has a caret that blinks, or none", () => {
        const carets = (more) => count(draw({ rows: ["a"], appearance: "dark", ...more }), 'class="caret"')
        assert.deepEqual([carets({}), carets({ caret: false })], [1, 0])
    })
    it("highlights the row that is given", () => {
        const at = (selected) => draw({ layout: PLAIN, rows: ["a", "b"], appearance: "dark", selected })
        assert.notEqual(at(1), at(0))
        assert.equal(at(0), at(undefined))
    })
    it("keeps signs of its own out of the text, and cuts a text that is too long", () => {
        const text = draw({ layout: PLAIN, rows: ["<b> & \"c\"", "long ".repeat(40)], label: "a < b" })
        assert.ok(text.includes("&lt;b&gt; &amp; &quot;c&quot;") && text.includes("<title>a &lt; b</title>") && /long…|lon…|lo…|l…/.test(text))
    })
    it("draws every layout, and every group that is opened is closed", () => {
        const rows = [{ label: "One", description: "first", section: "A", keys: ["⌘", "1"], icon: { symbol: "star" }, positions: [0] }, { label: "Two", section: "B", icon: { app: "x" }, enabled: false }]
        for (const layout of Object.keys(layouts)) {
            const text = draw({ layout, rows, text: "o", title: "Title", footer: { left: "here" }, actions: () => ["Copy"], fieldButtons: [] })
            assert.equal(count(text, "<g"), count(text, "</g>"), layout)
            assert.doesNotMatch(text, /NaN|undefined|\[object/, layout)
        }
    })
    it("throws for a mistake, also one in a part, which would be missing in the picture", () => {
        assert.throws(() => draw({ rows: ["a"], layout: "nope" }), /no layout "nope"/)
        assert.throws(() => draw({ rows: () => { throw new Error("broken") } }), /broken/)
        assert.throws(() => draw({ rows: ["a"], layers: [() => [{ type: "oval" }]] }), /cannot have the element "oval"/)
    })
})
