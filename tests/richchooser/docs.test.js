// The documentation in init.js, from which the README and the pages are made: it names all there is, and its
// examples work.

"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")
const { install } = require("./fake-hs.js")
const spoon = require("../../RichChooser.spoon2/init.js")
const { resolve } = require("../../RichChooser.spoon2/lib/looks.js")

const source = (name) => fs.readFileSync(path.join(__dirname, "../../RichChooser.spoon2", name), "utf8")
const comments = (source("init.js").match(/\/\*\*[\s\S]*?\*\//g) ?? []).map((one) => one.replace(/^ *(\/\*\*|\*\/|\*) ?/gm, ""))
const text = comments.join("\n")
const missing = (names) => names.filter((name) => !new RegExp(`\`[^\`\\n]*\\b${name}\\b[^\`\\n]*\``).test(text))

describe("the documentation", () => {
    /** @type {ReturnType<typeof install>} */
    let world
    beforeEach(() => { world = install() })
    afterEach(() => { spoon.shutdown(); world.remove() })

    it("names every option and every method of a chooser", () => {
        const options = [...source("lib/options.js").matchAll(/^ {4}(\w+): \["/gm)].map(([, name]) => name)
        assert.ok(options.length > 20)
        assert.deepEqual(missing([...options, ...Object.keys(spoon.create({}))]), [])
    })
    it("names every layout, theme, layer, colour and setting", () => {
        const [layouts, themes] = [Object.keys(spoon.layouts), Object.keys(spoon.ownThemes)]
        const all = [...layouts.map((layout) => resolve({ layout }, "dark")), ...themes.map((theme) => resolve({ theme }, "light"))]
        const inner = ["keycap", "badge", "button", "footer", "menu"]
        const settings = Object.keys(all[0]).concat(inner.flatMap((name) => Object.keys(all[0][name])))
        assert.deepEqual(missing([...new Set([...layouts, ...themes, ...Object.keys(spoon.layers), ...settings, ...all.flatMap(({ colors }) => Object.keys(colors))])]), [])
    })
    it("has examples that work: the short one, the launcher and the demo", () => {
        const example = comments[0].slice(comments[0].indexOf("@example") + "@example".length)
        const did = []
        const keys = {}
        const app = /** @type {any} */ (globalThis).hs
        const run = new Function("hs", example)
        run({
            ...app, spoons: { use: (_, { fn }) => fn(spoon) },
            hotkey: { bind: (_, key, pressed) => { keys[key] = pressed } },
            application: { launchOrFocus: (id) => did.push(id) }, pasteboard: { writeString: (one) => did.push(one) },
            caffeinate: { lockScreen: () => did.push("lock") }, ui: { alert: (one) => ({ show: () => did.push(one) }) },
        })
        assert.equal(world.focused?.isVisible, true)
        keys.f()
        world.focused.type("an")
        assert.deepEqual(world.focused.items.map((one) => one.text), ["Banana"])
        world.focused.press("return")
        keys.space()
        world.focused.type("sa")
        assert.ok(["Sa", "fari", "apps"].every((one) => world.texts.includes(one)), world.texts.join())
        world.focused.press("return")
        keys.space()
        world.focused.type("lo")
        world.focused.press("return")
        keys.space()
        world.keys["alt+c"].pressed()
        assert.deepEqual(did, ["Banana", "com.apple.Safari", "lock", "Safari"])
        assert.deepEqual(world.errors, [])
    })
    it("has an example of a layer that works", () => {
        const code = /```js\n(\/\/ A bar[\s\S]*?)```/.exec(text)?.[1]
        const chooser = new Function("spoon", `${code}\nreturn chooser`)(spoon)
        chooser.show()
        const bars = world.canvas.elements.filter((one) => one.frame?.w === 3)
        assert.deepEqual(bars.map((one) => one.fillColor), [resolve({}, "dark").colors.accent])
    })
})
