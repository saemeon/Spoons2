// The Spoon against the stand-in for Hammerspoon.

"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const { install, settle } = require("./fake-hs.js")
const spoon = require("../../ScreenText.spoon2/init.js")

/** @type {ReturnType<typeof install>} */
let world
beforeEach(() => { world = install() })
afterEach(() => { world.remove(); Object.assign(spoon, { languages: [], keepLineBreaks: true }) })

/** Starts a reading, lets the picture be made, and gives the result. */
async function drawn(reading) {
    await settle()
    world.task.draws()
    return reading
}
const noPictureStays = () => assert.deepEqual([...world.files], [])

describe("reading an area", () => {
    it("lets macOS draw it without a sound, and gives the text", async () => {
        world.text = "one\ntwo"
        assert.equal(await drawn(spoon.readArea()), "one\ntwo")
        assert.equal(world.task.path, "/usr/sbin/screencapture")
        assert.deepEqual(world.task.args.slice(0, -1), ["-x", "-i"])
        assert.match(world.task.args.at(-1), /^\/tmp-of-the-test\/ScreenText-.*\.png$/)
        noPictureStays()
    })
    it("gives what a code says in place of the text", async () => {
        world.text = "Scan me"
        world.codes = ["https://example.com", "42"]
        assert.equal(await drawn(spoon.readArea()), "https://example.com\n42")
        noPictureStays()
    })
    it("gives the text when codes cannot be read, and names that in the console", async () => {
        world.text = "one"
        world.codes = new Error("no osascript")
        assert.equal(await drawn(spoon.readArea()), "one")
        assert.match(world.errors[0], /no osascript/)
    })
    it("gives null after escape, with or without an error code", async () => {
        for (const code of [0, 1]) {
            const reading = spoon.readArea()
            await settle()
            world.task.ends("", code)
            assert.equal(await reading, null)
        }
        assert.deepEqual(world.read, [])
    })
    it("rejects with what macOS says when there is no picture", async () => {
        const reading = spoon.readArea()
        await settle()
        world.task.ends("could not create image from rect")
        await assert.rejects(reading, /could not create image from rect/)
    })
    it("deletes the picture when it cannot be read", async () => {
        world.text = new Error("Vision failed")
        await assert.rejects(drawn(spoon.readArea()), /Vision failed/)
        noPictureStays()
    })
    it("starts one drawing at a time, and another one after it", async () => {
        const first = spoon.readArea()
        await settle()
        assert.equal(await spoon.readArea(), null)
        assert.equal(world.tasks.length, 1)
        world.task.ends()
        await first
        world.text = "again"
        assert.equal(await drawn(spoon.readArea()), "again")
    })
    it("says where to allow it when macOS has not, and draws nothing", async () => {
        world.allowed = false
        await assert.rejects(spoon.readArea(), /Allow Screen Recording in Hammerspoon's settings/)
        assert.equal(world.tasks.length, 0)
    })
    it("ends the drawing and leaves no picture at a reload", async () => {
        const reading = spoon.readArea()
        await settle()
        const { task } = world
        spoon.shutdown()
        assert.equal(task.terminated, true)
        noPictureStays()
        assert.equal(await reading, null)
    })
})

describe("settings", () => {
    const optionsOf = async (options) => { await drawn(spoon.readArea(options)); return world.read.at(-1)?.options }

    it("lets macOS find the language, or takes those that are set", async () => {
        world.text = "one"
        assert.deepEqual(await optionsOf(), { automaticallyDetectsLanguage: true })
        spoon.languages = ["de-DE"]
        assert.deepEqual(await optionsOf(), { languages: ["de-DE"] })
        assert.deepEqual(await optionsOf({ languages: ["ja-JP"] }), { languages: ["ja-JP"] })
        assert.deepEqual(spoon.languages, ["de-DE"])
    })
    it("puts a space for each line break when they are not kept", async () => {
        world.text = "one\ntwo\nthree"
        assert.equal(await drawn(spoon.readArea({ keepLineBreaks: false })), "one two three")
        spoon.keepLineBreaks = false
        assert.equal(await drawn(spoon.readArea()), "one two three")
    })
    it("names an unknown option before it draws", async () => {
        await assert.rejects(spoon.readArea(/** @type {any} */ ({ language: "de" })), /no option "language"/)
        assert.equal(world.tasks.length, 0)
    })
})

describe("the whole screen and a file", () => {
    it("takes the screen with the focused window, and reads no codes", async () => {
        world.text = "all"
        world.codes = ["code"]
        assert.equal(await drawn(spoon.readScreen()), "all")
        assert.deepEqual(world.task.args.slice(0, -1), ["-x", "-R-1920,0,1920,1080"])
        noPictureStays()
    })
    it("rejects when there is no picture of the screen", async () => {
        const reading = spoon.readScreen()
        await settle()
        world.task.ends()
        await assert.rejects(reading, /no picture of the screen/)
    })
    it("reads a file without the permission, and keeps it", async () => {
        world.allowed = false
        world.files.add("/home/a.png")
        world.text = "from a file"
        assert.equal(await spoon.readFile("~/a.png"), "from a file")
        assert.deepEqual([...world.files], ["/home/a.png"])
    })
    it("names a file that is not there", async () => {
        await assert.rejects(spoon.readFile("~/b.png"), /no file ~\/b\.png/)
    })
})

describe("copying an area", () => {
    const run = () => /** @type {any} */ (spoon.bindings.copyArea.pressed())

    it("copies the text and shows how it begins, in one line", async () => {
        world.text = `one\ntwo ${"x".repeat(100)}`
        assert.equal(await drawn(run()), world.text)
        assert.equal(world.clipboard, world.text)
        assert.deepEqual(world.alerts, [`Copied: one two ${"x".repeat(52)}…`])
    })
    it("leaves the clipboard alone without a text, and says so", async () => {
        assert.equal(await drawn(run()), null)
        assert.deepEqual([world.clipboard, world.alerts], ["before", ["No text found"]])
    })
    it("says nothing after escape", async () => {
        const copying = run()
        await settle()
        world.task.ends()
        assert.equal(await copying, null)
        assert.deepEqual([world.clipboard, world.alerts], ["before", []])
    })
    it("shows what went wrong in place of rejecting", async () => {
        world.allowed = false
        assert.equal(await run(), null)
        world.allowed = true
        world.clipboardFails = true
        world.text = "one"
        assert.equal(await drawn(run()), null)
        assert.match(world.alerts[0], /may not record the screen/)
        assert.match(world.alerts[1], /could not be copied/)
    })
})
