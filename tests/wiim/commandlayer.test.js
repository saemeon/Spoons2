// What the Spoon gives the launcher Command Layer, with a stand-in for what the launcher gives it.

"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const { install, fakeSpeaker, settle } = require("./fake-hs.js")
const spoon = require("../../WiiM.spoon2/init.js")

/** @type {ReturnType<typeof install>} */
let world
let settings, alerts, drawn, plugin

beforeEach(() => {
    world = install({ "10.0.0.1": fakeSpeaker(), "10.0.0.2": fakeSpeaker() })
    settings = { speakers: [{ name: "Kitchen", address: "10.0.0.1" }], volumeStep: 5, defaultSpeaker: "" }
    alerts = []
    drawn = 0
    plugin = spoon.commandLayer({ setting: (key) => settings[key], alert: (text) => alerts.push(text), invalidate: () => { drawn++ } })
})
afterEach(() => { spoon.shutdown(); world.remove() })

const kitchen = () => world.speakers["10.0.0.1"]
const each = () => plugin.panel.items[0]
const item = (id) => each().items.find((one) => one.id === id)
const first = () => each().entries()[0]
const line = () => each().value(first())

describe("the plugin for Command Layer", () => {
    it("asks nothing and searches nothing until it is used", () => {
        assert.deepEqual([plugin.name, world.searches.length, world.tasks.length], ["wiim", 0, 0])
    })
    it("says what a speaker does", async () => {
        assert.equal(line(), "…")
        await plugin.panel.refresh()
        assert.equal(line(), "So What – Miles Davis · Spotify · Volume 30")
        Object.assign(kitchen().player, { mute: "1", status: "pause" })
        await plugin.panel.refresh()
        assert.equal(line(), "Paused · Spotify · Muted")
        kitchen().silent = true
        await plugin.panel.refresh()
        assert.deepEqual([line(), item("mute").when(first())], ["Does not answer", false])
    })
    it("sends what is picked", async () => {
        await plugin.panel.refresh()
        const speaker = first()
        await item("playPause").run(speaker)
        await item("next").run(speaker)
        await item("previous").run(speaker)
        await item("volume").set(35, speaker)
        await item("mute").set(true, speaker)
        await item("restart").run(speaker)
        for (const [id, value] of [["source", "optical"], ["preset", 6], ["equaliser", "R&B"], ["equaliser", "Off"], ["repeat", "shuffleOnce"], ["output", "coaxial"], ["sleepTimer", 30]]) await item(id).set(value, speaker)
        assert.deepEqual(kitchen().told, [
            "setPlayerCmd:onepause", "setPlayerCmd:next", "setPlayerCmd:prev", "setPlayerCmd:vol:35", "setPlayerCmd:mute:1", "reboot", "setPlayerCmd:switchmode:optical", "MCUKeyShortClick:6",
            "EQLoad:R%26B", "EQOff", "setPlayerCmd:loopmode:3", "setAudioOutputHardwareMode:3", "setShutdown:1800",
        ])
        assert.deepEqual(alerts, [])
    })
    it("offers what the speaker has", async () => {
        Object.assign(kitchen().answers, { EQGetList: '["Flat"]', getAudioInputCapbility: '{"audioInput":[{"mode":"line-in"},{"mode":"new"}]}', getPresetInfo: '{"preset_list":[{"number":6,"name":"Radio","source":"TuneIn"}]}' })
        await plugin.panel.refresh()
        const offered = async (id) => (await item(id).options(first()))
        assert.deepEqual((await offered("source")).map(({ label, value }) => [label, value]), [["Line In", "line-in"], ["new", "new"]])
        assert.deepEqual(await offered("preset"), [{ label: "Radio", value: 6, key: "6", description: "TuneIn" }])
        assert.deepEqual(await offered("equaliser"), ["Off", "Flat"])
        assert.deepEqual((await offered("repeat")).map(({ value }) => value), ["off", "all", "one", "shuffle", "shuffleOnce"])
    })
    it("tells a speaker that does not answer from one that cannot", async () => {
        await plugin.panel.refresh()
        kitchen().refusal = "unknown command"
        await item("next").run(first())
        kitchen().silent = true
        await item("previous").run(first())
        assert.deepEqual(alerts, ["Kitchen cannot do that", "Kitchen does not answer"])
    })
    it("offers a restart only for a speaker that can", async () => {
        settings.speakers.push({ name: "Office", address: "10.0.0.2" })
        kitchen().answers.getStatusEx = '{"project":"WiiM_Pro_Plus"}'
        await plugin.panel.refresh()
        assert.deepEqual(each().entries().map((speaker) => [speaker.name, item("restart").when(speaker)]), [["Kitchen", false], ["Office", true]])
        const before = drawn
        await plugin.panel.refresh()
        assert.equal(drawn, before)
    })
    it("means the chosen speaker, or the only one, and tells its input", async () => {
        const { wiimSpeaker, wiimSource } = plugin.context
        assert.deepEqual([await wiimSpeaker(), await wiimSource.get()], ["Kitchen", "wifi"])
        settings.speakers.push({ name: "Office", address: "10.0.0.2" })
        assert.deepEqual([await wiimSpeaker(), await wiimSource.get()], [undefined, undefined])
        settings.defaultSpeaker = "Office"
        world.speakers["10.0.0.2"].player.mode = "43"
        assert.deepEqual([await wiimSpeaker(), await wiimSource.get()], ["Office", "optical"])
    })
    it("reads a speaker that is found, and stops with the launcher", async () => {
        settings.speakers = []
        each().entries()
        world.announce("Office", ["10.0.0.2"])
        await settle()
        assert.equal(line(), "So What – Miles Davis · Spotify · Volume 30")
        plugin.dispose()
        assert.equal(world.searching, 0)
    })
})
