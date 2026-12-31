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
const OURS = ["chain", "merge", "createGuard"]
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
        assert.throws(() => spoon.show(/** @type {any} */ ({ layers: [] })), /needs w and h/)
        assert.throws(() => spoon.show({ w: 1, h: 1, layers: [{ circle: 1 }] }, { x: 0, y: 0 }), /needs one of/)
        assert.equal(world.alive.size, 0)
    })
})

describe("the Spoon", () => {
    it("offers what the core has for drawing, and four functions of its own", () => {
        assert.deepEqual(Object.keys(spoon).sort(), [...Object.keys(core).filter((name) => !OURS.includes(name)), "show", "textWidth", "demo", "shutdown"].sort())
    })
    it("gives what the core gives", () => {
        const width = (text) => text.length * 10
        const style = { size: 13, height: 24, color: "#111111", padding: 3 }
        assert.deepEqual(spoon.framed({ w: 1, h: 2 }, { fill: "#111111" }), core.framed({ w: 1, h: 2 }, { fill: "#111111" }))
        assert.deepEqual(spoon.line("a", { w: 1, h: 2 }, { size: 3, color: "#111111" }), core.line("a", { w: 1, h: 2 }, { size: 3, color: "#111111" }))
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
            for (const name of ["framed", "line", "icon", "keycap"]) assert.ok(texts.includes(name), name)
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
    const [own, more, moving] = [...comment.matchAll(/```js\n([\s\S]*?)```/g)].map(([, code]) => code)

    it("work as they are pasted", () => {
        assert.match(pasted, /show\(card\)/)
        new Function(pasted)()
        assert.equal(world.used, "CanvasElements")
        // the card, and the two halves of the demo
        assert.equal(visible().length, 3)
        const [{ elements: [{ canvas }] }] = visible()
        assert.deepEqual(canvas.elements.map((one) => one.type), ["rectangle", "text", "rectangle", "text"])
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
