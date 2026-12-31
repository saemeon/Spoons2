// The whole Spoon against the stand-in for Hammerspoon.

"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const { install } = require("./fake-hs.js")
const spoon = require("../../KeyboardLock.spoon2/init.js")

/** @type {ReturnType<typeof install>} */
let world
beforeEach(() => { world = install() })
afterEach(() => { world.stuck = false; spoon.shutdown(); spoon.seconds = 30; world.remove() })

const NOTHING = [0, 0, 0, 0]

/** The keyboard works, and nothing is left behind. */
function assertFree() {
    assert.equal(world.blocks(), false)
    assert.deepEqual(world.taken, NOTHING)
}

function lock(...given) {
    assert.equal(spoon.lock(...given), true)
    assert.equal(world.blocks(), true)
}

describe("locking", () => {
    it("blocks keys, modifiers and media keys, and leaves the mouse alone", () => {
        lock()
        assert.equal(world.send("flagsChanged", { flags: ["cmd", "leftCmd"] }), false)
        assert.equal(world.send("systemDefined", { systemKey: { keyCode: 16, isDown: true, isRepeat: false } }), false)
        assert.equal(world.send("systemDefined", { systemKey: null }), true)
        assert.deepEqual(world.tap.types, ["keyDown", "keyUp", "flagsChanged", "systemDefined"])
    })

    it("counts down in the middle of the screen and says how to unlock", () => {
        lock()
        assert.deepEqual(world.canvas.at, { x: 410, y: 335, w: 380, h: 130 })
        assert.deepEqual(world.texts, ["Keyboard locked", "Unlocks in 30 s", "Click here to unlock now"])
        world.wait(3)
        assert.equal(world.texts[1], "Unlocks in 27 s")
    })

    it("does not get longer with a second call", () => {
        lock(10)
        world.wait(8)
        lock(100)
        assert.deepEqual([world.taps.size, world.canvases.size], [1, 1])
        world.wait(2)
        assertFree()
    })

    it("is an action for a hotkey", () => {
        spoon.seconds = 5
        spoon.bindings.lock.pressed()
        assert.equal(world.blocks(), true)
        assert.equal(world.texts[1], "Unlocks in 5 s")
    })
})

describe("what was held before", () => {
    it("lets go of the modifiers of the shortcut, without those pressed since", () => {
        world.held = ["cmd", "leftCmd", "alt", "leftAlt", "capslock"]
        lock()
        assert.equal(world.send("flagsChanged", { flags: ["cmd", "leftCmd", "alt", "leftAlt", "shift", "leftShift"] }), false)
        const event = { name: "flagsChanged", flags: ["cmd", "leftCmd", "shift", "leftShift"] }
        assert.equal(world.tap.ask(event), true)
        assert.deepEqual(event.flags, ["cmd", "leftCmd"])
        assert.equal(world.send("flagsChanged", { flags: ["shift", "leftShift"] }), true)
        assert.equal(world.send("flagsChanged", { flags: [] }), false)
    })

    it("blocks the repeats of a key and lets its release pass", () => {
        lock()
        assert.equal(world.send("keyDown", { keyCode: 40 }), false)
        assert.equal(world.send("keyUp", { keyCode: 40 }), true)
    })

    it("lets a media key go only when it was held before", () => {
        const key = (keyCode, isDown, isRepeat = false) => world.send("systemDefined", { systemKey: { keyCode, isDown, isRepeat } })
        lock()
        assert.deepEqual([key(0, true, true), key(0, false)], [false, true])
        assert.deepEqual([key(16, true), key(16, true, true), key(16, false)], [false, false, false])
    })
})

describe("unlocking", () => {
    it("ends by its timer", () => {
        lock()
        world.wait(29.9)
        assert.equal(world.blocks(), true)
        world.wait(0.1)
        assertFree()
    })

    it("ends after 120 seconds at the latest", () => {
        lock(Infinity)
        assert.equal(world.texts[1], "Unlocks in 120 s")
        world.wait(120)
        assertFree()
    })

    it("ends with a click on the message", () => {
        lock()
        world.canvas.click()
        assertFree()
    })

    for (const name of ["unlock", "stop", "shutdown"]) {
        it(`ends with ${name}(), also when it is called twice`, () => {
            lock()
            spoon[name]()
            assertFree()
            spoon[name]()
            assertFree()
        })
    }

    for (const event of ["systemWillSleep", "screensDidSleep", "screensDidLock", "sessionDidResignActive"]) {
        it(`ends with ${event}`, () => {
            lock()
            world.happens(event)
            assertFree()
        })
    }

    it("ends by its timer alone, and by the countdown alone", () => {
        for (const timers of ["once", "repeating"]) {
            lock()
            world.wait(30, { timers })
            assert.deepEqual(world.taken, NOTHING)
        }
    })

    it("ends with the first key after its time when no timer came", () => {
        lock()
        world.wait(30, { timers: "none" })
        assertFree()
    })

    it("ends when the clock was set back", () => {
        lock()
        world.now -= 3_600_000
        assertFree()
    })

    it("ends when the message can no longer be drawn", () => {
        lock()
        world.fails = "draw"
        world.wait(1)
        assertFree()
        assert.deepEqual(world.alerts, ["Keyboard unlocked: no drawing"])
    })

    it("ends when the message is gone", () => {
        lock()
        world.canvas.shown = false
        world.wait(1)
        assertFree()
    })

    it("ends when Secure Input comes on, and says so", () => {
        lock()
        world.secure = true
        world.wait(1)
        assertFree()
        assert.match(world.alerts[0], /^Keyboard unlocked: an app has Secure Input on/)
    })

    it("ends when a key cannot be judged, and lets it pass", () => {
        world.held = ["cmd"]
        lock()
        assert.equal(world.tap.ask({ name: "flagsChanged", get flags() { throw new Error("no flags") } }), true)
        assertFree()
        assert.deepEqual([world.alerts, world.thrown], [["Keyboard unlocked: no flags"], []])
    })

    it("blocks nothing when the tap cannot be removed, and gives the rest back", () => {
        lock()
        world.stuck = true
        spoon.unlock()
        assert.equal(world.blocks(), false)
        assert.deepEqual(world.taken, [1, 0, 0, 0])
        assert.deepEqual(world.errors, ["[KeyboardLock] the tap is stuck"])
    })

    it("can lock again", () => {
        lock()
        spoon.unlock()
        lock(5)
        world.wait(5)
        assertFree()
    })
})

describe("not locking", () => {
    /** @type {[string, () => void, RegExp][]} */
    const cases = [
        ["without a screen", () => { world.screen = false }, /no screen/],
        ["when the message throws", () => { world.fails = "show" }, /no window/],
        ["when the message is not drawn", () => { world.fails = "draw" }, /no drawing/],
        ["when the message does not appear", () => { world.fails = "hidden" }, /cannot be shown/],
        ["without the Accessibility permission", () => { world.allowed = false }, /Accessibility/],
        ["without a tap", () => { world.fails = "tap" }, /Accessibility/],
        ["while Secure Input is on", () => { world.secure = true }, /Secure Input/],
    ]
    for (const [name, prepare, reason] of cases) {
        it(name, () => {
            prepare()
            assert.equal(spoon.lock(), false)
            assertFree()
            assert.equal(world.alerts.length, 1)
            assert.match(world.alerts[0], /^Keyboard not locked: /)
            assert.match(world.alerts[0], reason)
        })
    }

    it("for a time that is no number above 0", () => {
        for (const seconds of [0, -1, NaN, "30", null]) {
            assert.equal(spoon.lock(/** @type {any} */ (seconds)), false)
            assertFree()
        }
    })
})
