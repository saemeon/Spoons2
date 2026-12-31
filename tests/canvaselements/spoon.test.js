// The Spoon CanvasElements against a stand-in for Hammerspoon. The core itself is tested in tests/drawing/.

"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")
const core = require("../../drawing/index.js")
const spoon = require("../../CanvasElements.spoon2/init.js")
const { roomFor } = require("../../CanvasElements.spoon2/lib/stage.js")
const { gallery } = require("../../CanvasElements.spoon2/lib/gallery.js")

const SOURCE = fs.readFileSync(path.join(__dirname, "../../CanvasElements.spoon2/init.js"), "utf8")
// What the core has for the Spoons of this repository, and not for drawing.
const OURS = ["chain", "layoutsOf", "merge", "createGuard"]
const square = spoon.framed({ w: 40, h: 20 }, { fill: "#111111" })

/** @type {any} */
let world
const saved = { hs: globalThis.hs, HSImage: globalThis.HSImage }

beforeEach(() => {
    world = { alive: new Set(), order: [], timers: [], used: null }
    const create = (frame) => {
        const canvas = { frame, elements: [], calls: {}, shown: false }
        for (const name of ["level", "behaviorList", "ignoreMouseEvents"]) canvas[name] = (value) => { canvas.calls[name] = value; return canvas }
        canvas.replaceElements = (elements) => { canvas.elements = elements; return canvas }
        canvas.show = () => { canvas.shown = true; return canvas }
        canvas.minimumTextSize = ({ textSize = 27 }, text) => ({ w: text.length * textSize / 2, h: textSize })
        canvas.destroy = () => { assert.ok(world.alive.delete(canvas), "destroyed twice"); world.order.push(canvas) }
        world.alive.add(canvas)
        return canvas
    }
    globalThis.HSImage = class { static fromAppBundle() { return new globalThis.HSImage() } }
    globalThis.hs = {
        canvas: { create },
        screen: { main: () => ({ frame: { x: 100, y: 0, w: 1000, h: 800 } }) },
        timer: { doAfter(seconds, run) { const timer = { seconds, run, stopped: false, stop() { timer.stopped = true } }; world.timers.push(timer); return timer } },
        spoons: { use: (name, { fn }) => { world.used = name; fn(spoon) } },
    }
})
afterEach(() => { spoon.shutdown(); Object.assign(globalThis, saved) })
const visible = () => [...world.alive].filter((one) => one.shown)

describe("show", () => {
    it("puts an object at its place, lets clicks through, and removes it once", () => {
        const shown = spoon.show(square, { x: 7, y: 9 })
        const [canvas] = visible()
        assert.deepEqual([canvas.frame, canvas.elements.length, canvas.calls.ignoreMouseEvents], [{ x: 7, y: 9, w: 40, h: 20 }, 1, true])
        shown.remove()
        shown.remove()
        assert.equal(world.alive.size, 0)
    })
    it("uses the middle of the main screen without a place", () => {
        spoon.show(square)
        assert.deepEqual(visible()[0].frame, { x: 580, y: 390, w: 40, h: 20 })
    })
    it("leaves room for edges and shadows, and the object stays at its place", () => {
        // 2 for the edge, and 1.5 * 10 + 4 for the shadow
        const thing = spoon.framed({ w: 40, h: 20 }, { fill: "#111111", border: "#222222", borderWidth: 2, shadow: { blur: 10, color: "#000000", x: 1, y: -4 } })
        assert.equal(roomFor(thing), 21)
        spoon.show(thing, { x: 100, y: 100 })
        const [{ frame, elements }] = visible()
        assert.deepEqual([frame, elements[0].frame], [{ x: 79, y: 79, w: 82, h: 62 }, { x: 21, y: 21, w: 40, h: 20 }])
    })
    it("draws an object with a shadow as a whole, and removes the inner canvas last", () => {
        const shadow = { blur: 10, color: "#000000", x: 0, y: 5 }
        const shown = spoon.show({ ...square, shadow }, { x: 100, y: 100 })
        const [outer] = visible()
        const [element] = outer.elements
        assert.deepEqual([element.type, element.shadow.blurRadius, element.canvas.elements[0].frame], ["canvas", 10, { x: 20, y: 20, w: 40, h: 20 }])
        assert.deepEqual([outer.frame, element.canvas.frame], [{ x: 80, y: 80, w: 80, h: 60 }, { x: 0, y: 0, w: 80, h: 60 }])
        shown.remove()
        assert.deepEqual([world.order, world.alive.size], [[outer, element.canvas], 0])
    })
    it("says what is wrong, and leaves nothing behind", () => {
        assert.throws(() => spoon.show({ w: 0, h: 5, layers: [] }), /needs w and h above 0/)
        assert.throws(() => spoon.show({ w: 1, h: 1, layers: [{ circle: 1 }] }, { x: 0, y: 0 }), /needs one of/)
        assert.equal(world.alive.size, 0)
    })
})

describe("a bar", () => {
    const style = { fill: "#111111", track: "#222222" }
    const widths = (value, size = { w: 100, h: 10 }, more = {}) => spoon.bar(value, size, { ...style, ...more }).layers.map(({ box }) => box.w)

    it("shows its share above the track", () => {
        const thing = spoon.bar(0.6, { w: 100, h: 10 }, style)
        assert.deepEqual([thing.w, thing.h, thing.layers.map((one) => [one.fill, one.radius])], [100, 10, [["#222222", 5], ["#111111", 5]]])
        assert.deepEqual([widths(0.6), widths(1)], [[100, 60], [100, 100]])
    })
    it("has only its track at 0, and is never shorter than its round ends", () => {
        assert.deepEqual([widths(0), widths(0.02), widths(0.02, undefined, { radius: 0 })], [[100], [100, 10], [100, 2]])
    })
    it("has no larger radius than fits", () => {
        assert.deepEqual(spoon.bar(1, { w: 4, h: 10 }, { ...style, radius: 50 }).layers.map((one) => one.radius), [2, 2])
    })
})

describe("the Spoon", () => {
    it("offers what the core has for drawing, and five functions of its own", () => {
        assert.deepEqual(Object.keys(spoon).sort(), [...Object.keys(core).filter((name) => !OURS.includes(name)), "show", "textWidth", "demo", "shutdown", "bar"].sort())
    })
    it("gives what the core gives", () => {
        const width = (text) => text.length * 10
        const style = { size: 13, height: 24, color: "#111111", padding: 3 }
        assert.deepEqual(spoon.framed({ w: 1, h: 2 }, { fill: "#111111" }), core.framed({ w: 1, h: 2 }, { fill: "#111111" }))
        assert.deepEqual(spoon.text("a", { size: 3, color: "#111111" }, width), core.text("a", { size: 3, color: "#111111" }, width))
        assert.deepEqual(spoon.row([square, square], { gap: 2 }), core.row([square, square], { gap: 2 }))
        assert.deepEqual(spoon.column([square, square]), core.column([square, square]))
        assert.deepEqual(spoon.keycap("abc", style, width), core.keycap("abc", style, width))
        assert.deepEqual(spoon.flat(square, { x: 1, y: 2 }), core.flat(square, { x: 1, y: 2 }))
        assert.deepEqual(spoon.icon(/** @type {any} */ ("i"), { w: 1, h: 2 }), core.icon("i", { w: 1, h: 2 }))
    })
    it("measures a key cap by itself, and takes the measure down at the end", () => {
        // 6 letters of 5, and 2 * 4
        assert.equal(spoon.keycap("Return", { size: 10, height: 20, padding: 4, color: "#111111" }).w, 38)
        assert.equal(world.alive.size, 1)
        spoon.shutdown()
        assert.equal(world.alive.size, 0)
    })
    it("removes all it has shown when it shuts down, also twice, and can go on after it", () => {
        spoon.show(square)
        spoon.show({ ...square, shadow: { blur: 1, color: "#000000", x: 0, y: 0 } })
        spoon.demo()
        spoon.shutdown()
        spoon.shutdown()
        assert.deepEqual([world.alive.size, world.timers[0].stopped], [0, true])
        spoon.show(square)
        assert.equal(visible().length, 1)
    })
})

describe("a mistake", () => {
    const any = (value) => /** @type {any} */ (value)
    const text = { text: "a", frame: { x: 0, y: 0, w: 9, h: 9 }, size: 9, color: "#111111" }
    const of = (...layers) => () => spoon.flat(any({ w: 9, h: 9, layers }), { x: 0, y: 0 })
    const said = {
        "a setting that is missing": [() => spoon.text("a", any({ color: "#111111" })), 'text needs "size", a number above 0'],
        "a size of nothing": [() => spoon.text("a", { size: 0, color: "#111111" }), '"size" of text must be a number above 0'],
        "no settings at all": [() => spoon.text("a", any(undefined)), "text needs an object with size, color"],
        "a name that is wrong": [() => spoon.framed({ w: 9, h: 9 }, { colour: "#111111" }), 'framed has no setting "colour". There are: fill, border, borderWidth, shadow, radius, padding'],
        "a colour by its name": [() => spoon.framed({ w: 9, h: 9 }, { fill: "red" }), '"fill" of framed must be a colour such as "#FF9500" or "#FF950080", or a list of two or more'],
        "a size that is missing": [() => spoon.icon(null, any(undefined)), "icon needs a size { w, h }"],
        "a strength in percent": [() => spoon.icon(null, { w: 9, h: 9 }, 40), "the strength of icon must be a number from 0 to 1"],
        "a key cap without a height": [() => spoon.keycap("K", any({ size: 9, color: "#111111" })), 'keycap needs "height", a number above 0'],
        "no text": [() => spoon.keycap(any(undefined), { size: 9, height: 9, color: "#111111" }), "keycap needs a text"],
        "a share in percent": [() => spoon.bar(60, { w: 9, h: 9 }, { fill: "#111111", track: "#222222" }), "the value of bar must be a number from 0 to 1"],
        "a bar without a track": [() => spoon.bar(0.5, { w: 9, h: 9 }, any({ fill: "#111111" })), 'bar needs "track", a colour such as "#FF9500" or "#FF950080", or a list of two or more'],
        "a row of things that are no list": [() => spoon.row(any(square)), "row needs a list of objects"],
        "a row with something that is no object": [() => spoon.row(any([square, "K"])), "object 2 of row needs a list of layers"],
        "a place across that is none": [() => spoon.column([square], any({ align: "left" })), '"align" of column must be "start", "center" or "end"'],
        "a padding that is none": [() => spoon.framed(square, { padding: -1 }), '"padding" of framed must be a number from 0 on, or { x, y }'],
        "a wrong object in a box": [() => spoon.framed(any({ w: 1, h: 1, layers: [{}] }), {}), "layer 1 needs one of: box, outline, text, image, object"],
        "no layers": [() => spoon.show(any({ w: 9, h: 9 })), "an object needs a list of layers"],
        "a place that is no place": [() => spoon.show(square, any({ x: 9 })), "show needs a place { x, y }"],
        "a layer of no kind": [of(text, { circle: 1 }), "layer 2 needs one of: box, outline, text, image, object"],
        "a layer inside another object": [of({ object: { w: 9, h: 9, layers: [text, { ...text, size: undefined }] }, x: 0, y: 0 }), 'layer 2 (text) in the object of layer 1 needs "size", a number above 0'],
        "an object without a place": [of({ object: square }), 'layer 1 (object) needs "x", a number'],
        "a shadow without a colour": [of({ box: { x: 0, y: 0, w: 9, h: 9 }, shadow: { blur: 9, x: 0, y: 0 } }), '"shadow" of layer 1 (box) must be a shadow { blur, color, x, y }'],
        "a point that is none": [of({ outline: [[1, 2], [3]] }), '"outline" of layer 1 (outline) must be a list of points such as [10, 20]'],
    }
    for (const [name, [run, message]] of Object.entries(said)) {
        it(`is named: ${name}`, () => {
            assert.throws(run, { message: `CanvasElements: ${message}` })
            assert.equal(visible().length, 0)
        })
    }
    it("is not found where there is none", () => {
        assert.doesNotThrow(() => {
            spoon.framed({ x: 1, y: 2, w: 9, h: 9 }, { fill: ["#123", "11223344"], border: null, radius: undefined })
            spoon.framed({ w: 9, h: 9 }, { fill: { white: 1, alpha: 0.5 } })
            spoon.text("", { size: 9, color: "#111111" })
            assert.equal(spoon.keycap(any(7), { size: 10, height: 5, color: "#111111" }).layers[1].text, "7")
            spoon.flat({ w: 0, h: 0, layers: [] }, spoon.matrix({ x: 1, y: 1 }))
            spoon.show({ w: 9, h: 9, layers: [{ outline: [[0, 0], { x: 9, y: 9, c1x: 1, c1y: 2, c2x: 3, c2y: 4 }], fill: "#111111" }, { image: null, frame: { x: 0, y: 0, w: 9, h: 9 } }] })
        })
    })
    it("is not in the gallery either", () => {
        for (const appearance of /** @type {const} */ (["light", "dark"])) assert.doesNotThrow(() => spoon.flat(gallery(appearance, { width: () => 20, image: null }), { x: 0, y: 0 }))
    })
})

describe("the demo", () => {
    it("shows both appearances side by side, and goes away after its time", () => {
        spoon.demo(3)
        const [left, right] = visible().map((one) => one.frame)
        assert.ok(visible().length === 2 && left.x < right.x && left.y === right.y)
        assert.equal(world.timers[0].seconds, 3)
        world.timers[0].run()
        assert.equal(visible().length, 0)
    })
    it("names every ready-made element, and nothing goes over the edge", () => {
        for (const appearance of /** @type {const} */ (["light", "dark"])) {
            const thing = gallery(appearance, { width: (text, { textSize }) => text.length * textSize * 0.6, image: "i" })
            const elements = core.flat(thing, { x: 0, y: 0 })
            const texts = elements.map((one) => one.text)
            for (const name of ["text", "icon", "keycap", "bar", "framed", "row", "column"]) assert.ok(texts.includes(name), name)
            for (const { frame } of elements) if (frame) assert.ok(frame.x >= 0 && frame.x + frame.w <= thing.w && frame.y + frame.h <= thing.h, JSON.stringify(frame))
        }
    })
    it("shows the rest without the image of an icon", () => {
        globalThis.HSImage.fromAppBundle = () => null
        assert.doesNotThrow(() => gallery("dark", { width: () => 10, image: null }))
    })
})

describe("the examples of the documentation", () => {
    // Text after the example would be shown as a part of it, and running it fails.
    const comment = SOURCE.slice(0, SOURCE.indexOf("*/")).split("\n").map((row) => row.replace(/^ \* ?/, "")).join("\n")
    const [, pasted] = /@example\n([\s\S]*)$/.exec(comment) ?? []
    const [recipes, own, more, moving] = [...comment.matchAll(/```js\n([\s\S]*?)```/g)].map(([, code]) => code)

    it("work as they are pasted", () => {
        assert.match(pasted, /show\(card\)/)
        new Function(pasted)()
        assert.equal(world.used, "CanvasElements")
        // the card, and the two halves of the demo
        assert.equal(visible().length, 3)
        const [canvas] = visible()
        assert.deepEqual(canvas.elements.map((one) => one.type), ["rectangle", "text", "rectangle", "text"])
    })
    it("for a message, a level and a list of keys work too", () => {
        new Function("spoon", recipes)(spoon)
        const [message, level, list] = visible()
        assert.deepEqual([message, level, list].map(({ elements }) => elements.filter((one) => one.type === "text").map((one) => one.text)),
            [["Backup done"], ["60 %"], ["Keys", "⌘ K", "Search", "⌘ N", "New note", "⌘ ,", "Settings"]])
        // The labels begin at the same place
        assert.equal(new Set(["Search", "New note", "Settings"].map((label) => list.elements.find((one) => one.text === label).frame.x)).size, 1)
    })
    it("for an object of one's own work too", () => {
        new Function("spoon", own)(spoon)
        assert.deepEqual(visible()[0].elements.map((one) => one.type), ["segments", "rectangle", "text"])
        const canvas = { replaceElements(elements) { this.elements = elements } }
        new Function("spoon", "canvas", "card", "sign", more)(spoon, canvas, square, square)
        assert.equal(canvas.elements.length, 2)
    })
    it("for an object that moves too, and leave nothing behind", async () => {
        const moved = []
        let finished = () => {}
        globalThis.hs.canvas.animate = (_options, change) => { change(); return new Promise((resolve) => { finished = resolve }) }
        const { create } = globalThis.hs.canvas
        globalThis.hs.canvas.create = (frame) => Object.assign(create(frame), { setElementAttribute: (...all) => moved.push(all) })
        const sign = { ...square, layers: [...square.layers, { text: "a", frame: { x: 0, y: 0, w: 40, h: 20 }, size: 9, color: "#111111" }] }
        new Function("spoon", "sign", moving)(spoon, sign)
        const [{ elements: [element] }] = visible()
        assert.deepEqual([element.type, element.transformation.tX, element.canvas.elements.length], ["canvas", 10, 2])
        assert.deepEqual(moved.map(([index, key, value]) => [index, key, value.tX]), [[0, "transformation", 400]])
        finished()
        await new Promise((resolve) => setImmediate(resolve))
        assert.equal(world.alive.size, 0)
    })
})
