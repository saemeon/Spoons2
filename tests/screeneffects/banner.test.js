// The question for the text of a banner: a dialog, or the launcher Command Layer with a stand-in for it.

"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const effects = require("../../ScreenEffects.spoon2/init.js")
const { fakeHs, FakeImage } = require("./fake-hs.js")

describe("asking for the text of a banner", () => {
    let world, played
    const { play } = effects
    beforeEach(() => {
        world = fakeHs()
        globalThis.hs = world.hs
        globalThis.HSImage = FakeImage
        played = []
        effects.play = (...args) => { played.push(args); return effects }
    })
    afterEach(() => {
        effects.play = play
        effects.stop()
        delete globalThis.hs
        delete globalThis.HSImage
    })
    const press = () => effects.bindings.banner.pressed()
    const launcher = () => {
        const asked = []
        const plugin = effects.commandLayer({ setting: (name) => name === "banners" ? ["Cheers"] : undefined, executeCommand: (id) => { asked.push(id) } })
        return { asked, plugin, command: plugin.commands[0] }
    }

    it("asks in a dialog when there is no launcher, and plays nothing before the answer", () => {
        press()
        assert.deepEqual(world.prompts.map(({ text }) => text), ["Happy Birthday"])
        assert.equal(world.open().length, 0)
        world.prompts[0].press(1, "Well done")
        world.prompts[0].press(0, "  ")
        assert.equal(world.open().length, 0)
        world.prompts[0].press(0, "Well done")
        assert.ok(world.open().length > 0)
    })
    it("asks in the launcher instead, until that lets it go", () => {
        const { asked, plugin, command } = launcher()
        press()
        assert.deepEqual([asked, world.prompts.length], [[command.id], 0])
        plugin.dispose()
        press()
        assert.deepEqual([asked.length, world.prompts.length], [1, 1])
    })
    it("keeps the newer launcher when the older one goes after it", () => {
        const older = launcher()
        const newer = launcher()
        older.plugin.dispose()
        press()
        assert.deepEqual([older.asked.length, newer.asked.length], [0, 1])
        newer.plugin.dispose()
    })
    it("offers the presets of the setting, and plays the text that was given", () => {
        const { plugin, command } = launcher()
        assert.equal(command.args.text.text, true)
        assert.deepEqual(command.args.text.options(), ["Cheers"])
        command.run({ text: "Cheers" })
        assert.deepEqual(played, [["banner", { text: "Cheers" }]])
        plugin.dispose()
    })
})
