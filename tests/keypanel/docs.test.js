// The examples in the documentation run as they are written.

"use strict"

const { afterEach, beforeEach, describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { readFileSync } = require("node:fs")
const { join } = require("node:path")
const { install } = require("./fake-hs.js")
const spoon = require("../../KeyPanel.spoon2/init.js")

const overview = readFileSync(join(__dirname, "../../KeyPanel.spoon2/init.js"), "utf8").split("*/")[0].replace(/^ \* ?/gm, "")
const recipes = [...overview.matchAll(/```js\n(.*?)```/gs)].map(([, code]) => code)

describe("the examples in the documentation", () => {
    /** @type {any} */
    let world
    /** @type {Record<string, () => void>} */
    let hotkeys
    /** @type {string[]} */
    let launched

    beforeEach(() => {
        world = install()
        hotkeys = {}
        launched = []
        Object.assign(globalThis.hs, {
            application: { launchOrFocus: (app) => launched.push(app) },
            spoons: { use: (_, { fn }) => fn(spoon) },
        })
        globalThis.hs.hotkey.bind = (_, key, run) => { hotkeys[key] = run }
    })
    afterEach(() => {
        spoon.shutdown()
        world.remove()
    })
    const run = (code) => new Function("spoon", code)(spoon)

    it("opens an app", () => {
        run(overview.split("@example\n")[1].split("// or,")[0])
        hotkeys.o()
        world.press("n")
        assert.deepEqual(launched, ["com.apple.Notes"])
    })
    it("goes down a level, and back", () => {
        run(recipes[0])
        hotkeys.m()
        world.press("w")
        assert.ok(world.texts.includes("Calendar"))
        world.press("delete")
        assert.ok(world.texts.includes("Safari"))
        world.press("w", "m")
        assert.deepEqual([launched, world.taken], [["com.apple.mail"], [0, 0, 0]])
        hotkeys.m()
        assert.ok(world.texts.includes("Home"))
        world.press("delete")
        assert.deepEqual(world.taken, [0, 0, 0])
    })
    it("waits with the guide, and repeats a held key", () => {
        run(recipes[1])
        hotkeys.b()
        assert.equal(world.canvas.shown, false)
        world.down("k")
        world.hold("k")
        world.up("k")
        world.tick()
        assert.equal(world.canvas.shown, true)
        assert.ok(world.texts.includes("Brightness: 60"))
    })
    it("draws a dot on one tile", () => {
        run(recipes[2])
        hotkeys.i()
        assert.equal(world.canvas.elements.filter(({ type }) => type === "oval").length, 1)
        assert.deepEqual(world.errors, [])
    })
})
