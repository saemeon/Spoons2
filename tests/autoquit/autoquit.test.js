// AutoQuit with made-up apps and a made-up clock.

"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const { install, HAMMERSPOON } = require("./fake-hs.js")

const FILE = require.resolve("../../AutoQuit.spoon2/init.js")
const VIEWER = "org.example.viewer"
const EDITOR = "org.example.editor"
const OTHER = "org.example.other"

let world, spoon, other

beforeEach(() => {
    world = install()
    delete require.cache[FILE]
    spoon = require(FILE)
    other = world.open(OTHER, { front: true })
    spoon.apps = { [VIEWER]: 30 }
})
afterEach(() => {
    spoon.shutdown()
    world.remove()
})

describe("what is quit", () => {
    it("is a named app, its minutes after it left the front", () => {
        spoon.start()
        const viewer = world.open(VIEWER, { front: true })
        world.wait(100)
        world.front(other)
        world.wait(29)
        assert.equal(viewer.asked, 0)
        world.wait(2)
        assert.equal(viewer.asked, 1)
    })
    it("is also an app that was open before, or was opened behind the others", () => {
        const before = world.open(VIEWER)
        spoon.start()
        world.wait(10)
        const behind = world.open(VIEWER)
        world.wait(21)
        assert.deepEqual([before.asked, behind.asked], [1, 0])
        world.wait(10)
        assert.equal(behind.asked, 1)
    })
    it("has its own minutes for each app", () => {
        spoon.apps = { [VIEWER]: 30, [EDITOR]: 10 }
        const [viewer, editor] = [world.open(VIEWER), world.open(EDITOR)]
        spoon.start()
        world.wait(11)
        assert.deepEqual([viewer.asked, editor.asked], [0, 1])
        world.wait(20)
        assert.deepEqual([viewer.asked, editor.asked], [1, 1])
    })
    it("is no app that was not named, and with an empty list nothing", () => {
        const viewer = world.open(VIEWER)
        const editor = world.open(EDITOR)
        spoon.start()
        world.wait(1000)
        assert.deepEqual([viewer.asked, editor.asked], [1, 0])
        spoon.apps = {}
        spoon.start()
        assert.equal(world.timers.size, 0)
        world.wait(1000)
        assert.deepEqual([other.asked, editor.asked], [0, 0])
    })
    it("is no app that was used again in time", () => {
        const viewer = world.open(VIEWER)
        spoon.start()
        world.wait(20)
        world.front(viewer)
        world.front(other)
        world.wait(29)
        assert.equal(viewer.asked, 0)
        world.wait(2)
        assert.equal(viewer.asked, 1)
    })
})

describe("safety", () => {
    it("never quits the app in front, also when its move to the front was not told", () => {
        const viewer = world.open(VIEWER)
        spoon.start()
        world.front(viewer)
        world.wait(100)
        world.front(other)
        world.wait(5)
        other.isActive = false
        viewer.isActive = true
        world.wait(100)
        assert.equal(viewer.asked, 0)
    })
    it("never quits Finder or Hammerspoon", () => {
        for (const id of ["com.apple.finder", HAMMERSPOON]) {
            spoon.apps = { [id]: 1 }
            assert.throws(() => spoon.start(), /is never quit/)
            // Named after the start, it is left alone too.
            spoon.apps = {}
            spoon.start()
            spoon.apps = { [id]: 1 }
            const app = world.open(id)
            world.wait(10)
            assert.equal(app.asked, 0)
        }
    })
    it("asks, and never forces", () => {
        const viewer = world.open(VIEWER, { stays: true })
        spoon.start()
        world.wait(500)
        assert.deepEqual([viewer.asked, viewer.forced], [1, 0])
    })
    it("does not ask an app that stayed open again until it was used", () => {
        const viewer = world.open(VIEWER, { stays: true })
        spoon.start()
        world.wait(500)
        // Not after a pause either.
        spoon.pause()
        spoon.start()
        world.wait(500)
        assert.equal(viewer.asked, 1)
        world.front(viewer)
        world.front(other)
        world.wait(31)
        assert.equal(viewer.asked, 2)
    })
    it("does not count the time in which the Mac sleeps", () => {
        const viewer = world.open(VIEWER)
        spoon.start()
        world.wait(20)
        world.sleep(600)
        world.wait(9)
        assert.equal(viewer.asked, 0)
        world.wait(2)
        assert.equal(viewer.asked, 1)
    })
    it("leaves alone an app that keeps the Mac awake, and counts again from then", () => {
        const viewer = world.open(VIEWER)
        spoon.start()
        world.assertions = [{ pid: viewer.pid, name: "Playing audio" }]
        world.wait(31)
        world.assertions = [{ pid: other.pid, name: "Playing audio" }]
        world.wait(28)
        assert.equal(viewer.asked, 0)
        world.wait(2)
        assert.equal(viewer.asked, 1)
    })
    it("does not quit another app that got the number of the process", () => {
        const viewer = world.open(VIEWER)
        spoon.start()
        world.apps = world.apps.filter((app) => app !== viewer)
        const editor = world.open(EDITOR)
        editor.pid = viewer.pid
        world.wait(100)
        assert.deepEqual([viewer.asked, editor.asked], [0, 0])
    })
    it("refuses minutes that are no number above 0, and ignores them when they come later", () => {
        for (const minutes of [0, -1, NaN, Infinity, "30", null]) {
            spoon.apps = { [VIEWER]: /** @type {any} */ (minutes) }
            assert.throws(() => spoon.start(), /needs a number of minutes/)
        }
        spoon.apps = { [VIEWER]: 30 }
        const viewer = world.open(VIEWER)
        spoon.start()
        spoon.apps[VIEWER] = 0
        world.wait(100)
        assert.equal(viewer.asked, 0)
    })
    it("names an app that is not on this Mac in the console", () => {
        spoon.apps = { "no.such.app": 5, [VIEWER]: 30 }
        spoon.start()
        assert.deepEqual(world.warnings, ['AutoQuit: there is no app "no.such.app" on this Mac'])
    })
})

describe("stop and pause", () => {
    it("stop leaves no timer and no listener", () => {
        const viewer = world.open(VIEWER)
        spoon.start().start()
        assert.deepEqual([spoon.isRunning(), world.timers.size, world.listening], [true, 1, 4])
        spoon.stop()
        assert.deepEqual([spoon.isRunning(), world.timers.size, world.listening], [false, 0, 0])
        world.wait(100)
        assert.equal(viewer.asked, 0)
    })
    it("a pause with minutes ends by itself, and counting starts again", () => {
        const viewer = world.open(VIEWER)
        spoon.start()
        world.wait(20)
        spoon.pause(60)
        world.wait(59)
        assert.equal(spoon.isRunning(), false)
        world.wait(2)
        assert.equal(spoon.isRunning(), true)
        world.wait(28)
        assert.equal(viewer.asked, 0)
        world.wait(2)
        assert.equal(viewer.asked, 1)
        assert.throws(() => spoon.pause(0), /needs a number of minutes/)
    })
    it("stop ends a pause too", () => {
        spoon.start().pause(60).stop()
        world.wait(100)
        assert.equal(spoon.isRunning(), false)
    })
    it("the actions say what they did", () => {
        spoon.start()
        spoon.bindings.toggle.pressed()
        assert.equal(spoon.isRunning(), false)
        spoon.bindings.toggle.pressed()
        assert.equal(spoon.isRunning(), true)
        spoon.bindings.pauseHour.pressed()
        assert.deepEqual(world.alerts, ["AutoQuit is paused", "AutoQuit is on", "AutoQuit is paused for an hour"])
        world.wait(61)
        assert.equal(spoon.isRunning(), true)
    })
})

describe("the message", () => {
    it("says which app was quit, and nothing when it is off", () => {
        world.open(VIEWER)
        spoon.start()
        world.wait(31)
        assert.deepEqual(world.alerts, ["viewer was quit: not used for a while"])
        spoon.showMessage = false
        world.open(VIEWER)
        world.wait(31)
        assert.equal(world.alerts.length, 1)
    })
    it("waits until the app is gone, and says nothing when a person quits it", () => {
        const viewer = world.open(VIEWER, { stays: true })
        spoon.start()
        world.wait(31)
        assert.deepEqual(world.alerts, [])
        world.end(viewer)
        assert.equal(world.alerts.length, 1)
        world.end(world.open(VIEWER))
        const used = world.open(VIEWER, { stays: true })
        world.wait(31)
        world.front(used)
        world.end(used)
        assert.equal(world.alerts.length, 1)
    })
})
