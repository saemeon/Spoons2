// The pure parts, and the rules about what each part may know.

"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")
const { assign } = require("../../KeyPanel.spoon2/lib/keys.js")
const { clean } = require("../../KeyPanel.spoon2/lib/rows.js")
const { createModel } = require("../../KeyPanel.spoon2/lib/model.js")
const { checkOptions, checkContent } = require("../../KeyPanel.spoon2/lib/options.js")
const { measure, placePart, at } = require("../../KeyPanel.spoon2/lib/geometry.js")
const { resolve } = require("../../KeyPanel.spoon2/lib/looks.js")
const { layouts } = require("../../KeyPanel.spoon2/lib/layouts.js")
const { themes } = require("../../KeyPanel.spoon2/lib/drawing/themes.js")
const { contrast } = require("../../KeyPanel.spoon2/lib/drawing/vscode.js")
const { compose, onTiles } = require("../../KeyPanel.spoon2/lib/layers/index.js")

const row = (label, more = {}) => ({ label, ...more })
const listed = () => { const said = []; return { said, report: (part, error) => said.push(`${part}: ${error}`) } }

describe("the keys", () => {
    it("are the one a row asks for, else a letter of its label, else a free one", () => {
        assert.deepEqual(assign([row("Play"), row("Pause", { key: "P" }), row("Lap"), row("All"), row("Ü")]), ["l", "p", "a", "s", "d"])
    })
    it("are given once, and none to a row that cannot be picked", () => {
        const { said, report } = listed()
        assert.deepEqual(assign([row("One", { key: "x" }), row("Two", { key: "x" }), row("Now", { enabled: false, key: "n" }), row("New", { key: "f5" })], report), ["x", "t", undefined, "n"])
        assert.deepEqual(said, ['keys: "x" is asked for twice', 'keys: "f5" of "New" is not a letter or a digit'])
    })
    it("run out after 26 letters and 10 digits", () => {
        const keys = assign(Array.from({ length: 40 }, () => row("a")))
        assert.equal(new Set(keys.filter(Boolean)).size, 36)
        assert.equal(keys.filter((key) => !key).length, 4)
    })
})

describe("the rows", () => {
    it("get the types that the other parts need, and a sound one stays the same object", () => {
        const { said, report } = listed()
        const sound = row("a")
        const rows = clean([sound, "b", { label: 3, key: 4 }, null, {}], report)
        assert.equal(rows[0], sound)
        assert.deepEqual(rows.slice(1), [{ label: "b" }, { label: "3", key: "4" }])
        assert.deepEqual(said, ["rows: a row without a label is left out"])
    })
})

describe("the options", () => {
    it("throw when a name, a type or a value is wrong", () => {
        assert.throws(() => checkOptions({ row: [] }), /no option "row"/)
        assert.throws(() => checkOptions({ rows: () => [] }), /"rows" must be: array/)
        assert.throws(() => checkOptions({ appearance: "blue" }), /"light" or "dark"/)
        assert.throws(() => checkOptions({ delay: -1 }), /"delay" must be 0 or more/)
        assert.throws(() => checkContent({ layout: "guide" }), /no option "layout"/)
        checkOptions({ rows: [], title: undefined, delay: 0 })
    })
})

describe("the model", () => {
    const model = createModel(() => {})
    it("keeps the highlighted row when the rows change, or else its place", () => {
        model.update({ rows: ["a", "b", "c"] })
        assert.equal(model.select(2), true)
        model.update({ rows: ["c", "a"] })
        assert.equal(model.state.selected, 0)
        model.select(1)
        model.update({ rows: ["x"] })
        assert.equal(model.state.selected, 0)
        model.update({ rows: [] })
        assert.deepEqual([model.state.selected, model.row], [0, null])
    })
    it("changes only what is given, and does not go past the ends", () => {
        model.update({ title: "T", rows: ["a", "b"] })
        model.update({ lines: [1] })
        assert.deepEqual([model.state.title, model.state.lines, model.state.rows.length], ["T", ["1"], 2])
        assert.deepEqual([model.select(-1), model.select(2), model.select(0)], [false, false, false])
    })
})

describe("the geometry", () => {
    const SCREEN = { x: 100, y: 0, w: 1400, h: 800 }
    const place = (count, layout = "tiles", more = {}) =>
        measure({ title: "T", lines: [], rows: Array.from({ length: count }, (_, n) => row(`${n}`)), keys: [], selected: 0, ...more }, { ...resolve({ layout }, "dark"), margin: 10 }, more.screen ?? SCREEN)
    const onScreen = ({ canvas, panel }) => ({ x: canvas.x + panel.x, y: canvas.y + panel.y, w: panel.w, h: panel.h })

    it("puts large tiles in the middle, four in a row, and six when there are many", () => {
        // 4 tiles of 116, 3 gaps of 8, 14 on both sides; 2 rows of 104, a gap, 44 above, 14 below
        assert.deepEqual(onScreen(place(8)), { x: 542, y: 175, w: 516, h: 274 })
        assert.deepEqual([place(1).columns, place(12).columns, place(13).columns], [3, 4, 6])
    })
    it("puts small tiles along the lower edge", () => {
        // 4 tiles of 230, 3 gaps, 28; 2 rows of 32 with a gap, 44 above, 14 below; 32 off the edge
        assert.deepEqual(onScreen(place(5, "guide")), { x: 314, y: 638, w: 972, h: 130 })
        assert.deepEqual([place(1, "guide").columns, place(20, "guide").columns], [1, 4])
    })
    it("shows the rows of tiles that fit, with the highlighted one among them", () => {
        // 640 high at most: 5 rows of 112 after the 44 above and the 14 below
        const shown = (selected) => place(60, "tiles", { selected }).tiles.map((tile) => tile.index)
        assert.deepEqual([shown(0)[0], shown(0).at(-1), shown(59)[0], shown(59).at(-1)], [0, 29, 30, 59])
    })
    it("puts fewer tiles side by side on a narrow screen", () => {
        // 2 tiles of 230 and a gap in 600 - 28
        assert.equal(place(5, "guide", { screen: { x: 0, y: 0, w: 600, h: 800 } }).columns, 2)
    })
    it("leaves no room for a title or lines that are not there", () => {
        assert.equal(place(1, "tiles", { title: "" }).tiles[0].frame.y, 10 + 14)
        assert.equal(place(1, "tiles", { lines: ["a", "b"] }).tiles[0].frame.y, 10 + 14 + 3 * 22 + 8)
    })
    it("places a part from the left, from the right, or between both", () => {
        const tile = { x: 100, y: 50, w: 80, h: 40 }
        assert.deepEqual(placePart(tile, { left: 5, top: 2, w: 10, h: 10 }), { x: 105, y: 52, w: 10, h: 10 })
        assert.deepEqual(placePart(tile, { right: 5, top: 2, w: 10, h: 10 }), { x: 165, y: 52, w: 10, h: 10 })
        assert.deepEqual(placePart(tile, { left: 5, right: 15, top: 2, h: 10 }), { x: 105, y: 52, w: 60, h: 10 })
    })
    it("finds the tile at a point, and none in a gap", () => {
        const places = place(3)
        const { x, y } = places.tiles[1].frame
        assert.deepEqual([at(places, x, y), at(places, x - 1, y)], [1, -1])
    })
})

describe("a layout", () => {
    const sized = (layout) => resolve({ layout }, "dark")
    it("gives only what differs, and a part that is null is taken away", () => {
        assert.deepEqual(Object.keys(sized("guide").parts).sort(), ["icon", "key", "label", "mark"])
        const mine = sized({ extends: "guide", tileWidth: 99, parts: { mark: null } })
        assert.deepEqual([mine.tileWidth, mine.tileHeight, mine.parts.mark], [99, 32, undefined])
    })
    it("throws when something is wrong", () => {
        assert.throws(() => sized("nope"), /KeyPanel: there is no layout "nope". There are: tiles, guide/)
        assert.throws(() => sized({ gap: "8" }), /"gap" of a layout must be a number/)
        assert.throws(() => sized({ tileWidth: 0 }), /more than 0/)
        assert.throws(() => sized({ place: "top" }), /middle or bottom/)
        assert.throws(() => sized({ parts: { icon: { left: 1 } } }), /part "icon"/)
        assert.throws(() => sized({ colors: { text: "#111111" } }), /no "colors".*"theme"/)
        const loop = {}
        loop.extends = loop
        assert.throws(() => sized(loop), /extends itself/)
    })
})

describe("a theme", () => {
    const painted = (theme, appearance = /** @type {"dark" | "light"} */ ("dark")) => resolve({ theme }, appearance).colors
    it("is Amber when none is given, and goes with each layout", () => {
        for (const layout of Object.keys(layouts)) {
            assert.equal(resolve({ layout }, "dark").colors.background, "#1F1B18")
            assert.equal(resolve({ layout, theme: "Violet" }, "light").colors.selection, "#5A54A6")
        }
    })
    it("gives the tiles their colours, or names them itself", () => {
        const plain = painted({ colors: { text: "#111111", keycap: "#222222" } })
        assert.deepEqual([plain.symbol, plain.key], ["#111111", "#222222"])
        const own = painted({ colors: { text: "#111111", symbol: "#333333", key: "#444444", tile: "#555555", selectionBorder: "#666666" } })
        assert.deepEqual([own.symbol, own.key, own.tile, own.selectionBorder], ["#333333", "#444444", "#555555", "#666666"])
    })
    it("takes a gradient for an area, and names a mistake", () => {
        assert.deepEqual(painted({ colors: { background: ["#111111", "#222222"] } }).background, ["#111111", "#222222"])
        assert.throws(() => painted({ colors: { text: 1 } }), /colour "text" of a theme/)
        assert.throws(() => painted({ colors: { text: ["#111111", "#222222"] } }), /colour "text"/)
        assert.throws(() => painted("nope"), /KeyPanel: there is no theme "nope".*Amber, Violet, Graphite/)
        assert.throws(() => painted({ tileWidth: 5 }), /KeyPanel: .*not "tileWidth".*"layout"/)
    })
    it("can be read on the highlight", () => {
        for (const name of Object.keys(themes)) for (const appearance of /** @type {const} */ (["dark", "light"])) {
            const { selection, selectedText, text } = painted(name, appearance)
            // Graphite has a highlight that lets the ground through, and the same text on both.
            if (selection.length === 7) assert.ok(contrast(selectedText ?? text, selection) >= 4.5, `${name}, ${appearance}`)
        }
    })
})

describe("the border", () => {
    it("is as wide as the layout says", () => {
        const width = (layout) => {
            const filled = { ...resolve({ layout }, "dark"), layers: ["panel"] }
            const state = { title: "", lines: [], rows: [], keys: [], selected: 0 }
            return compose({ places: measure(state, filled, { x: 0, y: 0, w: 1400, h: 900 }), state, look: filled, image: () => null }, (_, run) => run())[0].strokeWidth
        }
        assert.deepEqual([width("tiles"), width({ extends: "guide", borderWidth: 3 })], [1, 3])
        assert.throws(() => resolve({ layout: { borderWidth: -1 } }, "dark"), /"borderWidth"/)
    })
})

describe("the layers", () => {
    const SCREEN = { x: 0, y: 0, w: 1400, h: 900 }
    function draw(rows, layout, layers, theme = "Amber") {
        const failed = []
        const guard = (part, run, fallback) => { try { return run() } catch (error) { failed.push(`${part}: ${error.message}`); return fallback } }
        const filled = { ...resolve({ layout, theme }, "light"), layers }
        const state = { title: "", lines: [], rows, keys: rows.map(() => "k"), selected: 0 }
        return { failed, elements: compose({ places: measure(state, filled, SCREEN), state, look: filled, image: (icon, color) => ({ symbol: icon.symbol, color }) }, guard) }
    }
    it("leave out one that fails, name it, and draw the others", () => {
        const { elements, failed } = draw([row("a")], "tiles", ["panel", "nope", onTiles(() => true, () => { throw new Error("oh") }), function mine() {}, "labels"])
        assert.deepEqual(elements.map((one) => one.type), ["rectangle", "text"])
        assert.match(failed[0], /^layer "nope": there is none of that name/)
        assert.equal(failed[1], "layer 3: oh")
        assert.match(failed[2], /^layer 4 "mine": it returned no list/)
    })
    it("mark a row that leads on and one that stays", () => {
        const { elements } = draw([row("a", { leads: true, stay: true }), row("b", { stay: true }), row("c")], "tiles", ["marks"])
        assert.deepEqual(elements.map((one) => one.image.symbol), ["chevron.right", "pin"])
    })
    it("draw no description where the layout has no place for it", () => {
        const rows = [row("a", { description: "d" })]
        assert.equal(draw(rows, "tiles", ["descriptions"]).elements.length, 1)
        assert.equal(draw(rows, "guide", ["descriptions"]).elements.length, 0)
    })
    it("write on the highlight in the colours that the theme has for it", () => {
        const rows = ["a", "b"].map((label) => row(label, { description: "d", icon: { symbol: "star" } }))
        const { elements } = draw(rows, "tiles", ["icons", "labels", "descriptions"], "Violet")
        assert.deepEqual(elements.map((one) => one.image?.color ?? one.textColor), ["#FFFFFF", "#1D1D1F", "#FFFFFF", "#1D1D1F", "#DEDCF5", "#6E6E75"])
    })
    it("draw on the chosen tiles only", () => {
        const { elements } = draw([row("a"), row("b")], "tiles", [onTiles((one) => one.label === "b", ({ frame }) => [{ type: "circle", frame }])])
        assert.equal(elements.length, 1)
    })
})

describe("the parts", () => {
    const LIB = path.join(__dirname, "../../KeyPanel.spoon2/lib")
    const code = (file) => fs.readFileSync(file, "utf8")
    const read = (dir) => fs.readdirSync(path.join(LIB, dir)).filter((name) => name.endsWith(".js")).map((name) => [name, code(path.join(LIB, dir, name)).replace(/^\s*(\/\/|\/?\*).*$/gm, "")])

    it("that are pure do not touch Hammerspoon or the files that do", () => {
        const pure = [...read("."), ...read("layers")].filter(([name]) => !["demo.js"].includes(name))
            // lib/panel.js connects them all; layers/panel.js has the same name and is pure.
            .filter(([, text]) => !text.includes("host/"))
        assert.equal(pure.length, 10)
        for (const [name, text] of pure) assert.doesNotMatch(text, /\bhs\.|\bHS[A-Z]\w+/, name)
    })
    it("in host/ know nothing of each other or of the rest", () => {
        for (const [name, text] of read("host")) assert.doesNotMatch(text, /require\(/, name)
    })
})
