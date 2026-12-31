"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const { readFileSync } = require("node:fs")
const { join } = require("node:path")
const { install, load, START } = require("./fake-hs.js")

/** @type {ReturnType<typeof install>} */
let world
/** @type {any} */
let spoon

beforeEach(() => { world = install(); spoon = load() })
afterEach(() => { spoon.shutdown(); world.remove() })

const reload = () => { spoon.shutdown(); spoon = load() }
const lines = () => spoon.timers().map(({ name, left, isPaused }) => `${name} ${left}${isPaused ? " paused" : ""}`)
const pomodoro = () => { const { phase, round, left, isPaused } = spoon.timers()[0]; return [phase, round, left / 60, isPaused] }

describe("timers", () => {
    it("does nothing until it is used", () => {
        spoon.startTimer("10 min tea")
        reload()
        assert.deepEqual([world.timers.length, world.items.length], [0, 0])
    })
    it("gives a timer, by text or by minutes", () => {
        assert.deepEqual(spoon.startTimer("10 min tea"), { id: "1", name: "tea", length: 600, left: 600, isPaused: false, end: START + 600_000, phase: null, round: null })
        assert.deepEqual([spoon.startTimer(5, "eggs").name, spoon.startTimer(2).name], ["eggs", "2 min"])
        assert.throws(() => spoon.startTimer("tea"), /"tea" does not begin with a length/)
    })
    it("runs several, and tells the end of each once", () => {
        const ended = []
        spoon.onEnd = (timer) => ended.push([timer.name, timer.left])
        spoon.startTimer("10 min tea")
        world.pass(0.4)
        spoon.startTimer("90s eggs")
        assert.deepEqual(lines(), ["eggs 90", "tea 600"])
        world.pass(89.9)
        assert.deepEqual(world.notices, [])
        world.pass(0.1)
        assert.deepEqual([world.notices, world.sounds, ended, lines()], [[["eggs", "Time is up"]], ["Glass"], [["eggs", 0]], ["tea 510"]])
        world.pass(1000)
        assert.deepEqual([ended.length, world.timers.length, world.kept], [2, 0, {}])
    })
    it("pauses, resumes and stops", () => {
        const { id } = spoon.startTimer("10 min tea")
        world.pass(60)
        assert.equal(spoon.pauseTimer(id).isPaused, true)
        assert.equal(spoon.pauseTimer(id), null)
        world.pass(3600)
        assert.deepEqual([lines(), world.timers.length], [["tea 540 paused"], 0])
        spoon.startTimer("20 min bread")
        assert.deepEqual(lines(), ["bread 1200", "tea 540 paused"])
        assert.equal(spoon.resumeTimer(id).end, world.time + 540_000)
        assert.equal(spoon.resumeTimer(id), null)
        assert.equal(spoon.stopTimer(id).name, "tea")
        assert.equal(spoon.stopTimer(id), null)
        assert.deepEqual([lines(), world.notices], [["bread 1200"], []])
    })
    it("is right after the Mac was asleep, and says when a timer ended meanwhile", () => {
        spoon.startTimer("60 min bread")
        spoon.startTimer("10 min tea")
        world.sleep(1800)
        world.pass(1)
        assert.deepEqual(lines(), ["bread 1799"])
        assert.equal(world.notices[0][0], "tea")
        assert.match(world.notices[0][1], /^Ended at .*10/)
    })
    it("goes on after a reload, with new ids", () => {
        spoon.startTimer("10 min tea")
        spoon.pauseTimer(spoon.startTimer("5 min eggs").id)
        reload()
        world.pass(60)
        spoon.start()
        assert.deepEqual(lines(), ["tea 540", "eggs 300 paused"])
        assert.equal(spoon.startTimer(1).id, "3")
        reload()
        // Another method takes them up too.
        assert.equal(spoon.pauseTimer("1").name, "tea")
    })
    it("tells after a reload what ended during it", () => {
        spoon.startTimer("10s tea")
        reload()
        world.time += 11_000
        const ended = []
        // It is no longer kept when it is told, so that a reload does not tell it twice.
        spoon.onEnd = ({ name }) => ended.push(name, { ...world.kept })
        spoon.start().start()
        assert.deepEqual([ended, world.notices, lines()], [["tea", {}], [["tea", "Time is up"]], []])
    })
    it("is silent after stop() until start()", () => {
        spoon.startTimer("10s tea")
        spoon.stop()
        world.pass(5)
        assert.deepEqual([world.timers.length, world.bar], [0, null])
        assert.deepEqual([spoon.start() === spoon, lines()], [true, ["tea 5"]])
    })
    it("lives with something else among what is kept", () => {
        world.kept["Timers.timers"] = [{ id: "4", name: "odd" }, null, { id: "5", name: "tea", length: 60_000, left: 60_000 }]
        assert.deepEqual(lines(), ["tea 60 paused"])
        reload()
        world.kept["Timers.timers"] = "odd"
        assert.deepEqual(lines(), [])
    })
    it("lets onEnd start the next timer, and survives one that fails", () => {
        spoon.onEnd = ({ name }) => { if (name === "a") spoon.startTimer("5s b"); else throw new Error("no") }
        spoon.startTimer("5s a")
        world.pass(5)
        assert.deepEqual(lines(), ["b 5"])
        world.pass(5)
        assert.deepEqual([lines(), world.errors], [[], ["Timers: onEnd failed: no"]])
    })
    it("plays the chosen sound, none, or says that there is no such sound", () => {
        for (const sound of ["Ping", "", "Nope"]) {
            spoon.sound = sound
            spoon.startTimer("1s")
            world.pass(1)
        }
        assert.deepEqual([world.sounds, world.notices.length, world.errors], [["Ping"], 3, ['Timers: there is no sound "Nope". There are: Glass']])
    })
})

describe("the menu bar", () => {
    it("shows the time left of the one that ends next, each second", () => {
        spoon.startTimer("2 min tea")
        spoon.startTimer("90s eggs")
        assert.deepEqual([world.bar.title, world.bar.symbol], ["1:30", "timer"])
        world.pass(1)
        assert.equal(world.bar.title, "1:29")
        world.pass(89)
        assert.equal(world.bar.title, "0:30")
        spoon.pauseTimer("1")
        assert.deepEqual([world.bar.title, world.bar.symbol, world.items.length], ["0:30", "pause.circle", 1])
        spoon.stopTimer("1")
        assert.equal(world.bar, null)
    })
    it("can be switched off, and the timer still ends", () => {
        spoon.menuBar = false
        spoon.startTimer("5s tea")
        assert.equal(world.bar, null)
        world.pass(5)
        assert.equal(world.notices.length, 1)
    })
    it("has a menu that steers each timer", () => {
        spoon.startTimer("10 min tea")
        const choose = (...path) => { let entry = { menu: world.menu }; for (const title of path) entry = entry.menu.find((each) => each.title === title); entry.fn() }
        choose("tea  10:00", "Pause")
        assert.deepEqual(world.menu.map(({ title }) => title), ["tea  10:00 (paused)", "-", "Start Timer…", "Start Pomodoro"])
        choose("tea  10:00 (paused)", "Resume")
        choose("tea  10:00", "Stop")
        spoon.startPomodoro()
        assert.deepEqual(world.menu.map(({ title }) => title), ["Work  25:00", "-", "Start Timer…"])
        choose("Work  25:00", "Skip")
        assert.deepEqual(lines(), ["Short Break 300"])
        choose("Start Timer…")
        assert.equal(world.prompts.length, 1)
    })
})

describe("a Pomodoro", () => {
    it("begins a break by itself and waits before the next work", () => {
        spoon.startPomodoro()
        assert.deepEqual(pomodoro(), ["work", 1, 25, false])
        world.pass(25 * 60)
        assert.deepEqual(pomodoro(), ["shortBreak", 1, 5, false])
        world.pass(5 * 60)
        assert.deepEqual(pomodoro(), ["work", 2, 25, true])
        world.pass(3600)
        assert.equal(spoon.startPomodoro().isPaused, false)
        assert.deepEqual(pomodoro(), ["work", 2, 25, false])
        assert.deepEqual(world.notices, [["Work is over", "Short Break, 5 min"], ["Short Break is over", "Work, round 2 of 4, waits for you to resume"]])
    })
    it("has a long break after the last round, and then begins anew", () => {
        Object.assign(spoon, { rounds: 2, work: 10, shortBreak: 1, longBreak: 20 })
        spoon.startPomodoro()
        const seen = [pomodoro()]
        for (let turn = 0; turn < 4; turn++) { spoon.skipPomodoro(); seen.push(pomodoro()) }
        assert.deepEqual(seen, [["work", 1, 10, false], ["shortBreak", 1, 1, false], ["work", 2, 10, false], ["longBreak", 2, 20, false], ["work", 1, 10, false]])
        assert.deepEqual([world.notices, world.sounds], [[], []])
    })
    it("goes on after a reload, and is only there once", () => {
        spoon.startPomodoro()
        world.pass(60)
        spoon.pauseTimer("pomodoro")
        reload()
        spoon.startPomodoro()
        spoon.startPomodoro()
        assert.deepEqual(spoon.timers().map(({ id, left }) => [id, left]), [["pomodoro", 24 * 60]])
        spoon.stopTimer("pomodoro")
        assert.equal(spoon.skipPomodoro(), null)
    })
    it("waits also with a break when the work ended during sleep", () => {
        spoon.startPomodoro()
        world.sleep(8 * 3600)
        world.pass(1)
        assert.deepEqual(pomodoro(), ["shortBreak", 1, 5, true])
        assert.match(world.notices[0][1], /^Ended at .*25.*\. Short Break, 5 min, waits for you to resume$/)
    })
    it("refuses a length that is none, and ends when the next phase has none", () => {
        spoon.work = 0
        assert.throws(() => spoon.startPomodoro(), /"work" must be a number of minutes above 0/)
        Object.assign(spoon, { work: 1, shortBreak: "x" })
        spoon.startPomodoro()
        world.pass(60)
        assert.deepEqual([lines(), world.notices, world.errors.length], [[], [["Work", "Time is up"]], 1])
    })
})

describe("the actions", () => {
    const press = (name) => spoon.bindings[name].pressed()
    it("ask for a timer, and again after a text that is no length", () => {
        press("start")
        world.prompts[0].press(1, "10")
        world.prompts[0].press(0, " ")
        world.prompts[0].press(0, "tea")
        assert.deepEqual([lines(), world.prompts.length, world.prompts[1].question, world.prompts[1].text], [[], 2, "“tea” does not begin with a length", "tea"])
        world.prompts[1].press(0, "3 min tea")
        assert.deepEqual(lines(), ["tea 180"])
    })
    it("pause, resume and stop the timer that ends next", () => {
        press("pause")
        press("stop")
        spoon.startTimer("5 min tea")
        press("pause")
        assert.deepEqual(lines(), ["tea 300 paused"])
        press("pause")
        assert.deepEqual(lines(), ["tea 300"])
        spoon.startTimer("1 min eggs")
        press("stop")
        assert.deepEqual(lines(), ["tea 300"])
    })
    it("start, pause, resume, skip and stop a Pomodoro beside another timer", () => {
        spoon.startTimer("1 min eggs")
        press("pomodoro")
        press("pomodoro")
        assert.deepEqual(lines(), ["eggs 60", "Work 1500 paused"])
        press("pomodoro")
        press("skip")
        assert.deepEqual(lines(), ["eggs 60", "Short Break 300"])
        press("stopPomodoro")
        assert.deepEqual(lines(), ["eggs 60"])
    })
    it("each have a name, an icon and other words", () => {
        for (const { message, icon, keywords } of Object.values(spoon.bindings)) assert.ok(message && icon.symbol && keywords.length)
    })
})

it("the example runs as it is written", () => {
    const source = readFileSync(join(__dirname, "../../Timers.spoon2/init.js"), "utf8")
    const example = source.split("@example\n")[1].split("*/")[0].replace(/^ \* ?/gm, "")
    const keys = {}, said = []
    Object.assign(globalThis.hs, {
        spoons: { use(name, { config, fn, start }) { assert.equal(name, "Timers"); Object.assign(spoon, config); fn?.(spoon); if (start) spoon.start() } },
        hotkey: { bind: (_, key, run) => { keys[key] = run } },
        speech: { speak: (text) => said.push(text) },
    })
    new Function("hs", example)(globalThis.hs)
    keys.e()
    world.pass(240)
    assert.deepEqual(said, ["The tea is ready"])
})
