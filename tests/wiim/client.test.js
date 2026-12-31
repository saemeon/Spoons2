// The Spoon as its callers see it, against the stand-in for Hammerspoon.

"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const { install, fakeSpeaker, settle } = require("./fake-hs.js")
const spoon = require("../../WiiM.spoon2/init.js")

/** @type {ReturnType<typeof install>} */
let world
beforeEach(() => { world = install({ "10.0.0.1": fakeSpeaker(), "10.0.0.2": fakeSpeaker() }) })
afterEach(() => { spoon.shutdown(); world.remove() })

const names = (speakers) => speakers.map(({ name }) => name)

describe("the client", () => {
    it("searches from the first use, and only once", () => {
        const wiim = spoon.create()
        assert.equal(world.searches.length, 0)
        assert.deepEqual([wiim.speakers(), wiim.speaker("Kitchen")], [[], null])
        assert.equal(world.searches.length, 1)
    })
    it("lists the speakers by name, and tells when that changes", () => {
        let told = 0
        const wiim = spoon.create({ onSpeakers: () => { told++ } })
        wiim.speakers()
        world.announce("Office", ["10.0.0.2"])
        world.announce("Kitchen", ["10.0.0.1"])
        assert.deepEqual([names(wiim.speakers()), told], [["Kitchen", "Office"], 2])
    })
    it("prefers the caller's address, read anew each time", () => {
        let own = [{ name: "Kitchen", address: "10.0.0.2" }]
        const wiim = spoon.create({ speakers: () => own })
        wiim.speakers()
        world.announce("Kitchen", ["10.0.0.1"])
        assert.deepEqual([wiim.speakers().length, wiim.speaker("Kitchen").address], [1, "10.0.0.2"])
        own = []
        assert.equal(wiim.speaker("Kitchen").address, "10.0.0.1")
    })
    it("reads every speaker, and only when it is asked to", async () => {
        const seen = []
        const wiim = spoon.create({ onState: (speaker, change) => seen.push([speaker.name, speaker.state?.volume, change]) })
        wiim.speakers()
        world.announce("Kitchen", ["10.0.0.1"])
        world.announce("Office", ["10.0.0.2"])
        await settle()
        assert.equal(world.tasks.length, 0)
        world.speakers["10.0.0.2"].silent = true
        await wiim.refresh()
        assert.deepEqual(seen, [["Kitchen", 30, null], ["Office", undefined, null]])
        assert.equal(wiim.speaker("Office").state, null)
    })
    it("keeps the state of a speaker that comes back", async () => {
        const wiim = spoon.create()
        wiim.speakers()
        world.announce("Kitchen", ["10.0.0.1"])
        await wiim.refresh()
        const kitchen = wiim.speaker("Kitchen")
        world.leave("Kitchen")
        assert.deepEqual([wiim.speaker("Kitchen"), kitchen.address], [null, null])
        world.announce("Kitchen", ["10.0.0.2"])
        assert.deepEqual([wiim.speaker("Kitchen") === kitchen, kitchen.address, kitchen.state.volume], [true, "10.0.0.2", 30])
    })
    it("steers the speaker that is meant", async () => {
        const wiim = spoon.create({ speakers: [{ name: "Kitchen", address: "10.0.0.1" }, { name: "Office", address: "10.0.0.2" }] })
        await wiim.speaker("Office").changeVolume(-3)
        assert.deepEqual([world.speakers["10.0.0.1"].told, world.speakers["10.0.0.2"].told], [[], ["setPlayerCmd:vol:27"]])
    })
    it("goes on when a callback fails, and says which", async () => {
        const wiim = spoon.create({ speakers: [{ name: "Kitchen", address: "10.0.0.1" }], onState: () => { throw new Error("oops") } })
        assert.equal((await wiim.speaker("Kitchen").read()).volume, 30)
        assert.deepEqual(world.errors, ["[WiiM] onState: oops"])
    })
    it("throws for an option it does not know", () => assert.throws(() => spoon.create({ speaker: [] }), /unknown option: speaker/))
})

describe("waiting for speakers", () => {
    it("ends with the first one", async () => {
        const waiting = spoon.create().waitForSpeakers()
        world.announce("Kitchen", ["10.0.0.1"])
        assert.deepEqual([names(await waiting), world.timers.size], [["Kitchen"], 0])
    })
    it("goes on when a device leaves that had no address", async () => {
        let ended = false
        spoon.create().waitForSpeakers().then(() => { ended = true })
        world.announce("Office", [], "")
        world.leave("Office")
        await settle()
        assert.equal(ended, false)
    })
    it("ends after the time, with none", async () => {
        const waiting = spoon.create().waitForSpeakers(2)
        await world.pass(2)
        assert.deepEqual(await waiting, [])
    })
    it("does not wait when there is one", async () => {
        const wiim = spoon.create({ speakers: [{ name: "Kitchen", address: "10.0.0.1" }] })
        assert.deepEqual([names(await wiim.waitForSpeakers()), world.timers.size], [["Kitchen"], 0])
    })
})

describe("shutdown", () => {
    it("ends the search, what waits and what is asked, without a callback", async () => {
        const seen = []
        const first = spoon.create({ onSpeakers: () => seen.push("speakers"), onState: () => seen.push("state") })
        const second = spoon.create({ speakers: [{ name: "Kitchen", address: "10.0.0.1" }], onState: () => seen.push("state") })
        const waiting = first.waitForSpeakers()
        world.hold = true
        const asked = second.speaker("Kitchen").setVolume(50)
        await settle()
        spoon.shutdown()
        assert.deepEqual([await waiting, await asked], [[], false])
        assert.deepEqual([world.searching, world.timers.size, world.tasks.every((task) => task.ended), seen], [0, 0, true, []])
    })
    it("leaves a client that starts nothing any more", async () => {
        const wiim = spoon.create({ speakers: [{ name: "Kitchen", address: "10.0.0.1" }] })
        wiim.speakers()
        spoon.shutdown()
        await wiim.refresh()
        assert.deepEqual([await wiim.waitForSpeakers(), world.searches.length, world.tasks.length], [wiim.speakers(), 1, 0])
    })
})

describe("the words", () => {
    it("have a label for each", () => {
        assert.deepEqual([spoon.inputs["line-in"], spoon.repeats, spoon.outputs], [
            "Line In", { off: "Off", all: "Repeat All", one: "Repeat One", shuffle: "Shuffle", shuffleOnce: "Shuffle Once" },
            { optical: "Optical", lineOut: "Line Out", coaxial: "Coaxial" },
        ])
    })
})
