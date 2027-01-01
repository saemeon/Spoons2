// The whole Spoon against the stand-in for Hammerspoon.

"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const { install } = require("./fake-hs.js")
const spoon = require("../../VoiceInput.spoon2/init.js")

/** @type {ReturnType<typeof install>} */
let world
beforeEach(() => { world = install() })
afterEach(() => { spoon.shutdown(); world.remove() })

const NOTHING = [0, 0, 0, 0]
const RED = "#FF453A"
// `dim` of the theme Amber, in light.
const GREY = "#6F6254"

function start(options = {}) {
    const log = []
    const note = (name) => (value) => { log.push(value === undefined ? [name] : [name, value]) }
    const listening = spoon.listen({ onText: note("text"), onResult: note("result"), onError: note("error"), onCancel: note("cancel"), ...options })
    return { listening, log, task: world.task }
}

describe("listening", () => {
    it("shows what it hears, and gives the text once", () => {
        const { listening, log, task } = start({ languages: ["en_US", "de_CH"] })
        assert.deepEqual(task.args, ["en_US", "de_CH"])
        assert.deepEqual([world.canvas.shown, world.shows], [true, ["…", GREY]])
        task.tell({ listening: true })
        assert.deepEqual(world.shows, ["Speak now", RED])
        task.tell({ live: "open" }, { live: "open " }, { live: "open Safari" })
        assert.deepEqual([world.shows, listening.text], [["open Safari", RED], "open Safari"])
        listening.finish()
        assert.deepEqual([task.inputClosed, task.terminated, world.shows, listening.isListening], [true, false, ["open Safari", GREY], true])
        task.tell({ text: "Open Safari.", guesses: ["Open Safari.", "Open safari"], language: "en_US" })
        task.end()
        assert.deepEqual(log, [["text", "open"], ["text", "open Safari"], ["result", { text: "Open Safari.", heard: "Open Safari.", guesses: ["Open Safari.", "Open safari"], language: "en_US" }]])
        assert.deepEqual([world.taken, listening.isListening], [NOTHING, false])
    })

    it("stays finishing when the program is ready only after that", () => {
        const { listening, task } = start()
        listening.finish()
        task.tell({ listening: true })
        assert.deepEqual(world.shows, ["…", GREY])
    })

    it("gives everything back before it calls", () => {
        let taken
        const { task } = start({ onResult: () => { taken = world.taken } })
        task.tell({ text: "yes" })
        assert.deepEqual(taken, NOTHING)
    })

    it("tells an error of the program, and that it ended early", () => {
        const refused = start()
        refused.task.tell({ error: "There is no microphone" })
        refused.task.end()
        assert.deepEqual([refused.log, world.taken], [[["error", "There is no microphone"]], NOTHING])
        const broken = start()
        broken.task.err("noise")
        broken.task.end()
        assert.deepEqual([broken.log, world.taken], [[["error", "The listener stopped"]], NOTHING])
    })

    it("ignores what the program writes about itself", () => {
        const { log, task } = start()
        task.err("a warning without an end")
        task.tell({ text: "yes" })
        assert.deepEqual(log, [["result", { text: "yes", heard: "yes", guesses: [], language: "" }]])
    })

    it("tells when the program cannot start, and keeps nothing", () => {
        world.launchFails = true
        assert.deepEqual([start().log, world.taken], [[["error", "no such file"]], NOTHING])
    })

    it("does not start without the program, or with a wrong option", () => {
        assert.throws(() => start({ wait: 1 }), /no option "wait"/)
        world.built = false
        assert.throws(() => start(), /Call build\(\) first/)
        assert.deepEqual([world.tasks.length, world.taken], [0, NOTHING])
    })
})

describe("the end of a listening", () => {
    it("comes when nothing new is heard", () => {
        const { task } = start({ silence: 1 })
        task.tell({ listening: true })
        world.wait(5)
        assert.equal(task.inputClosed, false)
        task.tell({ live: "open" })
        world.wait(0.8)
        assert.equal(task.inputClosed, false)
        world.wait(0.2)
        assert.equal(task.inputClosed, true)
    })

    it("can wait longer while a key is held", () => {
        let held = true
        const { task } = start({ silence: () => held ? 2 : 1 })
        task.tell({ live: "open" })
        world.wait(1.6)
        assert.equal(task.inputClosed, false)
        held = false
        world.wait(0.2)
        assert.equal(task.inputClosed, true)
    })

    it("comes after the longest time, also without a word", () => {
        const { task } = start({ silence: 0, longest: 3 })
        world.wait(2.8)
        assert.equal(task.inputClosed, false)
        world.wait(0.2)
        assert.equal(task.inputClosed, true)
    })

    it("comes at once on escape or cancel(), without a text", () => {
        const escaped = start()
        world.escape.pressed()
        assert.deepEqual([escaped.log, escaped.task.terminated, world.taken], [[["cancel"]], true, NOTHING])
        const cancelled = start()
        cancelled.listening.finish()
        cancelled.listening.cancel()
        cancelled.listening.cancel()
        cancelled.task.tell({ live: "late" }, { text: "late" })
        assert.deepEqual([cancelled.log, world.taken], [[["cancel"]], NOTHING])
    })

    it("comes for the first one when another starts", () => {
        const first = start()
        const second = start()
        assert.deepEqual([first.log, first.task.terminated, second.listening.isListening], [[["cancel"]], true, true])
        assert.deepEqual(world.taken, [1, 1, 1, 1])
    })

    it("leaves one running when onCancel starts another", () => {
        start({ onCancel: () => { start() } })
        start()
        assert.deepEqual(world.taken, [1, 1, 1, 1])
    })

    it("comes with shutdown(), which calls nothing", () => {
        const { log, task } = start()
        spoon.shutdown()
        assert.deepEqual([log, task.terminated, world.taken], [[], true, NOTHING])
    })
})

describe("the display and escape", () => {
    it("can be left out", () => {
        start({ display: false, escape: false })
        assert.deepEqual([world.canvases.size, world.escape], [0, null])
    })

    it("has the theme that you choose, light or dark as macOS is", () => {
        const background = (theme) => { start({ theme }); return world.canvas.elements[0].fillColor }
        assert.deepEqual([background(undefined), background("violet")], ["#FBF7F1", "#F3F3F6"])
        world.style = "dark"
        assert.deepEqual([background(undefined), background({ dark: "Graphite", light: "Amber" })], ["#1F1B18", "#1C1C1F"])
        assert.equal(background({ extends: "Violet", colors: { background: "#123456" } }), "#123456")
    })

    it("says at once that there is no such theme, and leaves the listening before alone", () => {
        const { listening } = start()
        assert.throws(() => spoon.listen({ theme: "Ambr" }), /VoiceInput: there is no theme "Ambr"/)
        assert.throws(() => spoon.listen({ theme: 3 }), /"theme" must be: string or object/)
        assert.equal(listening.isListening, true)
    })

    it("can be your own", () => {
        const states = []
        const { listening, task } = start({ display: () => ({ show: ({ phase, text }) => { states.push(`${phase}:${text}`) }, remove: () => { states.push("gone") } }) })
        task.tell({ listening: true }, { live: "open" })
        listening.finish()
        listening.cancel()
        assert.deepEqual([states, world.canvases.size], [["starting:", "listening:", "listening:open", "finishing:open", "gone"], 0])
    })

    it("does not stop the listening when it or a callback fails", () => {
        const fails = () => { throw new Error("broken") }
        const { log, task } = start({ display: () => ({ show: fails, remove: fails }), onText: fails })
        task.tell({ live: "a" }, { live: "b" }, { text: "b" })
        assert.deepEqual(log, [["result", { text: "b", heard: "b", guesses: [], language: "" }]])
        assert.deepEqual(world.errors, ["[VoiceInput] display: broken", "[VoiceInput] onText: broken"])
    })

    it("is not there without a screen", () => {
        world.remove()
        world = install({ screen: false })
        const { log, task } = start()
        task.tell({ text: "yes" })
        assert.deepEqual([log.length, world.errors], [1, []])
    })
})

describe("dictation", () => {
    const settle = () => new Promise((resolve) => setImmediate(resolve))
    const SAID = { text: "um I wrote it in tarot and it is good", guesses: ["I wrote it in tarot", "I wrote it in Zotero"], language: "en_US" }

    it("tells the program the words", () => {
        const { task } = start({ words: ["Zotero", "New York"], languages: ["en_US", "de_CH"] })
        assert.deepEqual(task.args, ["--word", "Zotero", "--word", "New York", "en_US", "de_CH"])
    })

    it("writes the fixed words, also in the other readings, each once", () => {
        const { log, task } = start({ replace: { tarot: "Zotero" } })
        task.tell(SAID)
        assert.deepEqual(log, [["result", { text: "um I wrote it in Zotero and it is good", heard: SAID.text, guesses: ["I wrote it in Zotero"], language: "en_US" }]])
    })

    it("cleans up with the model, without the microphone and with the display", async () => {
        const { log, listening, task } = start({ cleanUp: true, replace: { tarot: "Zotero" }, mute: true })
        task.tell({ listening: true }, SAID)
        task.end()
        const model = world.task
        assert.notEqual(model, task)
        assert.deepEqual([task.terminated, world.output.muted, listening.isListening, world.shows[1], log], [true, false, true, GREY, []])
        assert.match(model.input, /\nI wrote it in Zotero and it is good\n/)
        assert.equal(model.args.some((arg) => arg.includes("Zotero")), false)
        assert.equal(model.inputClosed, true)
        // A minute of nothing does not end it as a listening would, but 20 seconds are the most.
        world.wait(10)
        model.answer("I wrote it in Tarot, and it is good – süss.")
        await settle()
        assert.deepEqual([log[0][1].text, log[0][1].heard, "problem" in log[0][1]], ["I wrote it in Zotero, and it is good – süss.", SAID.text, false])
        assert.deepEqual([world.taken, listening.isListening, log.length], [NOTHING, false, 1])
    })

    it("gives the text without filler words when the model fails, is slow or is not there", async () => {
        const plain = "I wrote it in tarot and it is good"
        const problemAfter = async (act, options) => {
            const { log, task } = start({ cleanUp: true, ...options })
            task.tell(SAID)
            act(world.task)
            await settle()
            assert.deepEqual([log.length, log[0][1].text, world.taken], [1, plain, NOTHING])
            return log[0][1].problem
        }
        assert.match(await problemAfter((model) => { model.err("You must agree to the license"); model.end(1) }), /sudo fm license/)
        assert.match(await problemAfter((model) => { model.end(1) }), /gave no answer/)
        assert.match(await problemAfter(() => { world.wait(20) }), /took too long/)
        world.remove()
        world = install({ model: false })
        assert.match(await problemAfter(() => {}), /comes with macOS 27/)
    })

    it("can be cancelled while it cleans up", async () => {
        const { log, task } = start({ cleanUp: true })
        task.tell(SAID)
        const model = world.task
        world.escape.pressed()
        await settle()
        assert.deepEqual([log, model.terminated, world.taken], [[["cancel"]], true, NOTHING])
    })

    it("takes a function of your own, and keeps the text when that fails", async () => {
        const given = []
        const own = start({ cleanUp: async (text, { language }) => { given.push(text, language); return "mine" } })
        own.task.tell(SAID)
        await settle()
        assert.deepEqual([given, own.log[0][1].text, own.log[0][1].heard], [[SAID.text, "en_US"], "mine", SAID.text])
        for (const [cleanUp, problem] of [[() => { throw new Error("broken") }, "broken"], [() => 5, "cleanUp gave no text"]]) {
            const { log, task } = start({ cleanUp })
            task.tell(SAID)
            await settle()
            assert.deepEqual([log[0][1].text, log[0][1].problem], [SAID.text, problem])
        }
    })

    it("does not replace twice when that would grow the text", async () => {
        const { log, task } = start({ cleanUp: (text) => text, replace: { tarot: "tarot cards" } })
        task.tell(SAID)
        await settle()
        assert.equal(log[0][1].text, "um I wrote it in tarot cards and it is good")
    })

    it("does not clean up when nothing was heard", () => {
        const { log, task } = start({ cleanUp: true })
        task.tell({ text: "" })
        assert.deepEqual([log[0][1].text, world.tasks.length], ["", 1])
    })

    it("mutes only while it listens, and leaves a muted or missing device alone", () => {
        start()
        assert.equal(world.output.muted, false)
        const { listening } = start({ mute: true })
        assert.equal(world.output.muted, true)
        listening.cancel()
        assert.equal(world.output.muted, false)
        start({ mute: true })
        spoon.shutdown()
        assert.equal(world.output.muted, false)
        world.output.muted = true
        start({ mute: true }).listening.cancel()
        assert.equal(world.output.muted, true)
        world.output = null
        start({ mute: true }).listening.cancel()
        assert.deepEqual(world.errors, [])
    })

    it("keeps the sound off from one listening to the next, and gives it back after the last", () => {
        start({ mute: true })
        const second = start({ mute: true })
        assert.equal(world.output.muted, true)
        second.listening.cancel()
        assert.equal(world.output.muted, false)
    })
})

describe("the program", () => {
    it("is built once into a folder of its own, also when two ask for it", async () => {
        world.built = false
        assert.equal(spoon.isBuilt(), false)
        const both = Promise.all([spoon.build(), spoon.build()])
        assert.equal(world.builds.length, 1)
        const [{ path, args }] = world.builds
        assert.equal(path, "/bin/sh")
        assert.match(args[3], /^\/home\/Library\/Caches\/VoiceInput\/listener-[0-9a-f]{12}$/)
        assert.deepEqual(args.slice(4).map((file) => file.split("/").at(-1)), ["output.swift", "understood.swift", "ear.swift", "sound.swift", "listen.swift"])
        world.builds[0].done()
        await both
        await spoon.build()
        assert.deepEqual([world.builds.length, spoon.isBuilt()], [1, true])
        assert.equal(start().task.path, args[3])
    })

    it("has another name when its source changes", () => {
        spoon.isBuilt()
        const before = world.asked
        const { read } = globalThis.hs.fs
        globalThis.hs.fs.read = (path) => read(path) + (path.endsWith("ear.swift") ? "// new" : "")
        spoon.isBuilt()
        assert.notEqual(world.asked, before)
    })

    it("tells why it cannot be built, and can be tried again", async () => {
        world.built = false
        const failed = spoon.build()
        world.builds[0].fail(Object.assign(new Error("exit 1"), { stderr: "In file\near.swift:5:1: error: no such module\n" }))
        await assert.rejects(failed, { message: "VoiceInput: the listener could not be built. ear.swift:5:1: error: no such module" })
        const again = spoon.build()
        world.builds[1].done()
        await again
    })
})

describe("the demo", () => {
    it("builds, listens and shows the text", async () => {
        world.built = false
        const demo = spoon.demo()
        world.builds[0].done()
        await demo
        world.task.tell({ text: "hello" })
        assert.deepEqual(world.alerts, ["Preparing the listener once. This takes some seconds…", "hello"])
    })
})
