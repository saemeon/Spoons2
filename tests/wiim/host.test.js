// The files in host/, each against the stand-in for Hammerspoon.

"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const { install, fakeSpeaker, settle } = require("./fake-hs.js")
const { find } = require("../../WiiM.spoon2/lib/host/bonjour.js")
const { createHttp } = require("../../WiiM.spoon2/lib/host/http.js")

/** @type {ReturnType<typeof install>} */
let world
beforeEach(() => { world = install({ "10.0.0.1": fakeSpeaker() }) })
afterEach(() => world.remove())

describe("finding devices", () => {
    let changes, search
    beforeEach(() => { changes = 0; search = find("_linkplay._tcp.", () => { changes++ }) })

    it("lists one when its IPv4 address is known, until it leaves", () => {
        world.announce("Kitchen", ["fe80::1", "10.0.0.1"])
        assert.deepEqual([world.searches[0].type, search.list(), changes], ["_linkplay._tcp.", [{ name: "Kitchen", address: "10.0.0.1" }], 1])
        world.leave("Kitchen")
        world.leave("Kitchen")
        assert.deepEqual([search.list(), changes], [[], 2])
    })
    it("tells a new address, and not the same one twice", () => {
        const service = world.announce("Kitchen", ["10.0.0.1"])
        service.callback("resolved")
        assert.equal(changes, 1)
        service.addresses = ["10.0.0.9"]
        service.callback("resolved")
        assert.deepEqual([changes, search.list()[0].address], [2, "10.0.0.9"])
    })
    it("asks again for an address that did not come, but not while it is asked for", () => {
        const failed = world.announce("Kitchen", [], "error")
        const slow = world.announce("Office", [], "")
        search.retry()
        assert.deepEqual([failed.resolves, slow.resolves], [2, 1])
    })
    it("ignores the address of one that left", () => {
        const slow = world.announce("Office", ["10.0.0.2"], "")
        world.leave("Office")
        slow.callback("resolved")
        assert.deepEqual([search.list(), changes], [[], 1])
    })
    it("searches again after an error, and keeps what it knows", () => {
        world.announce("Kitchen", ["10.0.0.1"])
        world.fail()
        assert.equal(world.searching, 0)
        search.retry()
        world.announce("Kitchen", ["10.0.0.1"], "")
        assert.deepEqual([world.searching, search.list().length, changes], [1, 1, 1])
    })
    it("stops", () => {
        world.announce("Kitchen", ["10.0.0.1"])
        search.stop()
        assert.deepEqual([world.searching, search.list()], [0, []])
    })
})

describe("asking over HTTPS", () => {
    let http
    beforeEach(() => { http = createHttp() })

    it("puts the questions in one call, and gives an answer for each", async () => {
        assert.deepEqual(await http.ask("10.0.0.1", ["getShutdown", "getFoo"], 3), ["0", "unknown command"])
        const [task] = world.tasks
        assert.deepEqual([world.tasks.length, task.path, task.args.slice(-2)], [1, "/usr/bin/curl", ["https://10.0.0.1/httpapi.asp?command=getShutdown", "https://10.0.0.1/httpapi.asp?command=getFoo"]])
        assert.equal(world.timers.size, 0)
    })
    it("gives null for a speaker that is off", async () => {
        assert.equal(await http.ask("10.0.0.2", ["getShutdown"], 3), null)
    })
    it("keeps the other answers when the last one fails", async () => {
        world.hold = true
        const asked = http.ask("10.0.0.1", ["getShutdown", "getFoo"], 3)
        world.tasks[0].output("0\u001e\u001e")
        world.tasks[0].end(52)
        assert.deepEqual(await asked, ["0", ""])
    })
    it("takes an empty answer for one", async () => {
        world.speakers["10.0.0.1"].answers.getShutdown = ""
        assert.deepEqual(await http.ask("10.0.0.1", ["getShutdown"], 3), [""])
    })
    it("ends all questions together after the limit", async () => {
        world.hold = true
        const asked = http.ask("10.0.0.1", ["getShutdown", "getFoo"], 3)
        await settle()
        await world.pass(3)
        assert.deepEqual([await asked, world.tasks[0].ended], [null, true])
    })
    it("ends what is running when it stops", async () => {
        world.hold = true
        const asked = http.ask("10.0.0.1", ["getShutdown"], 3)
        http.stop()
        assert.deepEqual([await asked, world.tasks[0].ended, world.timers.size], [null, true, 0])
    })
})
