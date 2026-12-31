"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const { execFileSync } = require("node:child_process")
const effects = require("../../ScreenEffects.spoon2/init.js")
const { beatIn } = require("../../ScreenEffects.spoon2/lib/tempo.js")
const { fakeHs, FakeImage } = require("./fake-hs.js")
const { seeded } = require("./box.js")

/** Nine seconds with a hit on each beat and a softer one between two of them. */
function song(bpm, first, { between = 0.4, noise = 0.05 } = {}) {
    const random = seeded(3)
    const beat = 60 / bpm
    return Array.from({ length: 900 }, (_, index) => {
        const near = (offset) => {
            const turns = (index * 0.01 - first - offset * beat) / beat
            return Math.exp(-(((turns - Math.round(turns)) * beat / 0.012) ** 2))
        }
        return near(0) + between * near(0.5) + noise * random()
    })
}

describe("the beat in what is heard", () => {
    it("is found with its tempo and its place", () => {
        for (const [bpm, first] of [[92, 0.3], [100, 0.11], [118.5, 0.4], [128, 0.2], [140, 0.05]]) {
            const found = beatIn(song(bpm, first), 0.01)
            assert.ok(found && Math.abs(found.bpm - bpm) <= 0.2, `${bpm}: ${found?.bpm}`)
            assert.ok(Math.abs(found.first - first) < 0.02, `${bpm}: ${found.first}`)
        }
    })
    it("has halves and quarters: ten hits a second are 150 with four to a beat, and not 120 with five", () => {
        for (let start = 0; start < 5; start++) {
            // Each second hit is stronger, as in the song in which this went wrong.
            const hits = Array.from({ length: 900 }, (_, index) => [1, 0.4][(index + start) % 10] * (((index + start) % 20 < 10) ? 1 : 0.55) || 0.1)
            assert.equal(beatIn(hits, 0.01)?.bpm, 150, `${start}`)
        }
    })
    it("is counted twice as fast or half as fast when a song is very slow or very fast", () => {
        // Nothing marks the middle between two beats of the slow one, so both 60 and its double fit.
        const [slow, fast] = [song(60, 0.2, { between: 0.5 }), song(200, 0.2, { between: 0 })].map((hits) => beatIn(hits, 0.01))
        assert.deepEqual([slow?.bpm, fast?.bpm], [120, 100])
    })
    it("is null for noise, silence and too little sound", () => {
        for (let seed = 1; seed <= 10; seed++) assert.equal(beatIn(Array.from({ length: 900 }, seeded(seed)), 0.01), null, `${seed}`)
        for (const nothing of [[], Array(900).fill(0), song(120, 0).slice(0, 700)]) assert.equal(beatIn(nothing, 0.01), null)
    })
})

describe("dancing to the music", () => {
    let world, alerts, runs, answer, isBuilt, isAllowed
    beforeEach(() => {
        world = fakeHs();
        [alerts, runs, isBuilt, isAllowed] = [[], [], true, true]
        answer = async () => ({ stdout: "" })
        globalThis.HSImage = FakeImage
        globalThis.hs = Object.assign(world.hs, {
            ui: { alert: (message) => ({ show: () => alerts.push(message) }) },
            permissions: { checkScreenRecording: () => isAllowed },
            fs: { read: (path) => fs.readFileSync(path, "utf8"), exists: () => isBuilt, homeDirectory: () => "/home" },
            hashing: { sha256: () => "0123456789abcdef" },
            task: { runAsync: (path, args, options) => { runs.push({ path, args, options }); return answer(path) } },
        })
        effects.bpm = 120
    })
    afterEach(() => {
        effects.stop()
        effects.bpm = 120
        delete globalThis.hs
        delete globalThis.HSImage
    })
    const settled = () => new Promise((done) => setImmediate(done))

    it("starts the disco on a beat, a little early as it has to be drawn", async () => {
        // The clock is at 1000. The sound began at 990.95 and has its first beat 0.2 later, at 991.15.
        // At 100 a minute a beat comes each 0.6 seconds: at 999.55, and at 1000.15.
        answer = async () => ({ stdout: JSON.stringify({ at: 990.95, hits: song(100, 0.2) }) })
        effects.listen()
        assert.deepEqual(alerts, ["Listening to the music…"])
        effects.listen()
        await settled()
        assert.equal(runs.length, 1)
        assert.deepEqual(runs[0], { path: "/home/Library/Caches/ScreenEffects/listener-0123456789ab", args: ["9"], options: { timeout: 19 } })
        assert.ok(Math.abs(effects.bpm - 100) <= 0.1)
        world.advance(0.09)
        assert.equal(world.open().length, 0)
        world.advance(0.05)
        assert.equal(world.open().length, 1)
    })
    it("builds its program first, if there is none", async () => {
        isBuilt = false
        effects.listen()
        await settled()
        const [{ path, args }] = runs
        assert.deepEqual([path, args[3], args.slice(4).map((file) => file.split("/").at(-1))], ["/bin/sh", "/home/Library/Caches/ScreenEffects/listener-0123456789ab", ["hits.swift", "listen.swift"]])
        assert.ok(args.slice(4).every((file) => fs.existsSync(file)))
        assert.equal(runs.length, 2)
    })
    it("says what went wrong, and can be tried again", async () => {
        const failing = [
            [() => { isAllowed = false }, /may not hear what the Mac plays.*Screen & System Audio Recording/],
            [() => { isAllowed = true; answer = async () => { throw Object.assign(new Error("exit 1"), { stderr: "In a file\nx.swift:1: error: no such module\n" }) } }, /could not listen. x.swift:1: error: no such module/],
            [() => { answer = async () => ({ stdout: JSON.stringify({ at: 990, hits: [] }) }) }, /^No clear beat was heard$/],
        ]
        for (const [prepare, message] of failing) {
            prepare()
            effects.listen()
            await settled()
            assert.match(alerts.at(-1), message)
        }
        assert.deepEqual([alerts.length, effects.bpm, world.open().length], [6, 120, 0])
    })
    it("starts nothing after it was stopped, while it listens or while it waits for the beat", async () => {
        answer = async () => ({ stdout: JSON.stringify({ at: 990.95, hits: song(100, 0.2) }) })
        effects.listen().stop()
        await settled()
        assert.deepEqual([effects.bpm, world.waiting()], [120, 0])
        effects.listen()
        await settled()
        assert.equal(world.waiting(), 1)
        effects.stop()
        world.advance(5)
        assert.deepEqual([world.open().length, alerts.length], [0, 2])
    })
    it("has a program that finds the hits in a sound file", { skip: !fs.existsSync("/usr/bin/swiftc") && "no Swift on this computer" }, (test) => {
        const folder = fs.mkdtempSync(`${require("node:os").tmpdir()}/listener-`)
        test.after(() => fs.rmSync(folder, { recursive: true }))
        // A click each half second, the first after 0.3 seconds, at 8000 numbers a second
        const sound = Buffer.alloc(44 + 2 * 72000)
        sound.write("RIFF", 0); sound.writeUInt32LE(36 + 144000, 4); sound.write("WAVEfmt ", 8); sound.writeUInt32LE(16, 16)
        sound.writeUInt16LE(1, 20); sound.writeUInt16LE(1, 22); sound.writeUInt32LE(8000, 24); sound.writeUInt32LE(16000, 28)
        sound.writeUInt16LE(2, 32); sound.writeUInt16LE(16, 34); sound.write("data", 36); sound.writeUInt32LE(144000, 40)
        for (let click = 0; click < 17; click++) for (let index = 0; index < 200; index++) {
            sound.writeInt16LE(Math.round(20000 * Math.exp(-index / 40) * Math.sin(index)), 44 + 2 * (2400 + click * 4000 + index))
        }
        fs.writeFileSync(`${folder}/clicks.wav`, sound)
        const sources = ["hits", "listen"].map((name) => `${__dirname}/../../ScreenEffects.spoon2/lib/listener/${name}.swift`)
        execFileSync("/usr/bin/swiftc", ["-parse-as-library", "-O", "-swift-version", "5", ...sources, "-o", `${folder}/listener`])
        const { at, hits } = JSON.parse(execFileSync(`${folder}/listener`, [`${folder}/clicks.wav`], { encoding: "utf8" }))
        const found = beatIn(hits, 0.01)
        assert.ok(found && Math.abs(found.bpm - 120) <= 0.1, `${found?.bpm}`)
        assert.ok(Math.abs(at + found.first - 0.3) < 0.02, `${at + found.first}`)
    })
})
