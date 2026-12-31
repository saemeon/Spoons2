// What the Spoon gives the launcher Command Layer, with a stand-in for what the launcher gives it.

"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const { install, load } = require("./fake-hs.js")

/** @type {ReturnType<typeof install>} */
let world
let spoon, plugin, drawn, isOpen, waits

beforeEach(() => {
    world = install()
    spoon = load()
    drawn = 0
    isOpen = true
    waits = []
    plugin = spoon.commandLayer({ invalidate: () => { drawn++ }, isOpen: () => isOpen, host: { after: (seconds, run) => waits.push(run) } })
})
afterEach(() => { spoon.shutdown(); world.remove() })

const rows = () => plugin.sources["timers.running"].rows("")
const typed = (text) => plugin.sources["timers.typed"].rows(text)
const run = (id, args) => plugin.commands.find((each) => each.id === id).run(args)

describe("the plugin for Command Layer", () => {
    it("starts what is typed", () => {
        assert.deepEqual(typed("tea"), [])
        const [row] = typed("10 min tea")
        assert.equal(row.label, "Start tea")
        assert.match(row.description, /^10 min · until .*10/)
        run(row.command, row.args)
        assert.equal(spoon.timers()[0].name, "tea")
    })
    it("lists the timers, and a pick pauses and resumes", () => {
        spoon.startTimer("10 min tea")
        assert.match(rows()[0].description, /^10:00 left · until .*10/)
        assert.deepEqual(rows().map(({ label }) => label), ["tea", "Start Pomodoro"])
        run(rows()[0].command, rows()[0].args)
        assert.equal(rows()[0].description, "10:00 left · Paused")
        run(rows()[0].command, rows()[0].args)
        assert.equal(rows()[0].isPaused, false)
        run("timers.pause", { timer: rows()[0] })
        assert.equal(rows()[0].isPaused, true)
        run("timers.resume", { timer: rows()[0] })
        assert.equal(rows()[0].isPaused, false)
        run("timers.stop", { timer: "1" })
        run(rows()[0].command)
        assert.deepEqual(rows().map(({ label, isPomodoro }) => [label, isPomodoro]), [["Work", true]])
        run("timers.skip", { timer: rows()[0] })
        assert.equal(rows()[0].label, "Short Break")
    })
    it("draws again each second, only while it is open and something runs", () => {
        rows()
        assert.equal(waits.length, 0)
        spoon.startTimer("10 min tea")
        const before = drawn
        rows()
        rows()
        assert.equal(waits.length, 1)
        waits.pop()()
        assert.equal(drawn, before + 1)
        rows()
        isOpen = false
        waits.pop()()
        rows()
        assert.deepEqual([drawn, waits.length], [before + 1, 0])
    })
    it("draws at each change, until the launcher lets it go", () => {
        spoon.startTimer("10 min tea")
        assert.equal(drawn, 1)
        plugin.dispose()
        spoon.stopTimer("1")
        assert.equal(drawn, 1)
    })
})
