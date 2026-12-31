// One speaker, with a clock and a network of the test's own.

"use strict"

const { describe, it, beforeEach } = require("node:test")
const assert = require("node:assert/strict")
const { createSpeaker } = require("../../WiiM.spoon2/lib/speaker.js")
const { fakeSpeaker, settle } = require("./fake-hs.js")

let device, speaker, seen, time, held, address

beforeEach(() => {
    device = fakeSpeaker()
    seen = []
    time = 0
    held = null
    address = "10.0.0.1"
    speaker = createSpeaker("Kitchen", {
        address: () => address,
        ask: async (_, questions) => {
            const answers = device.silent ? null : questions.map(device.answer)
            if (held) await new Promise((resolve) => held.push(resolve))
            return answers
        },
        onState: (change) => seen.push([speaker.state?.volume, change]),
        now: () => time,
    })
})

const release = async () => { const all = held; held = null; for (const go of all) go(); await settle() }
const reads = () => device.asked.filter((question) => question === "getPlayerStatus").length

describe("reading", () => {
    it("is unknown first, then the state, and null for one that is silent", async () => {
        assert.equal(speaker.state, undefined)
        assert.equal((await speaker.read()).volume, 30)
        device.silent = true
        assert.deepEqual([await speaker.read(), speaker.state], [null, null])
        assert.deepEqual(seen, [[30, null], [undefined, null]])
    })
    it("tells only a state that is new", async () => {
        await speaker.read()
        await speaker.read()
        assert.deepEqual([reads(), seen.length], [2, 1])
    })
    it("asks once for reads at the same time, and not again while the state is young", async () => {
        await Promise.all([speaker.read(), speaker.read()])
        time = 2999
        await speaker.read(3)
        assert.equal(reads(), 1)
        time = 3000
        await speaker.read(3)
        assert.equal(reads(), 2)
    })
    it("asks a silent speaker again, however young its state is", async () => {
        device.silent = true
        await speaker.read()
        device.silent = false
        assert.equal((await speaker.read(3)).volume, 30)
    })
    it("asks nothing without an address", async () => {
        address = null
        assert.deepEqual([await speaker.read(), await speaker.next(), device.asked], [null, false, []])
    })
})

describe("a command that is refused", () => {
    for (const refusal of ["unknown command", '{"status":"Failed"}']) it(`resolves with false, and the state is the speaker's again: ${refusal}`, async () => {
        await speaker.read()
        device.refusal = refusal
        assert.deepEqual([await speaker.setVolume(55), speaker.state.volume], [false, 30])
        assert.deepEqual([await speaker.changeVolume(5), speaker.state.volume], [false, 30])
        assert.deepEqual([await speaker.restart(), speaker.state.volume], [false, 30])
        assert.deepEqual(device.told, ["setPlayerCmd:vol:55", "setPlayerCmd:vol:35", "reboot"])
    })
    it("is not one that is answered with nothing, or with OK as JSON", async () => {
        await speaker.read()
        for (const answer of ["", '{"status":"OK"}']) {
            device.answer = (question) => question === "reboot" ? answer : question === "getPlayerStatus" ? JSON.stringify(device.player) : "unknown command"
            assert.equal(await speaker.restart(), true, answer)
        }
    })
})

describe("a change of the input", () => {
    it("may drop the first question of a read, which is then asked again", async () => {
        await speaker.read()
        const { answer } = device
        let dropped = 0
        device.answer = (question) => { const said = answer(question); return question === "getPlayerStatus" && device.told.length && !dropped++ ? "" : said }
        assert.equal(await speaker.setInput("optical"), true)
        assert.deepEqual([speaker.state?.volume, seen.length, reads()], [30, 1, 3])
    })
    it("is read twice at most", async () => {
        const { answer } = device
        device.answer = (question) => { const said = answer(question); return question === "getPlayerStatus" ? "" : said }
        assert.deepEqual([await speaker.read(), reads()], [null, 2])
    })
    it("may bring another volume, from which the next step counts", async () => {
        await speaker.read()
        const { answer } = device
        device.answer = (question) => { const said = answer(question); if (question.includes("switchmode")) device.player.vol = "60"; return said }
        held = []
        const sent = speaker.setInput("optical")
        await settle()
        held.shift()() // the question for the inputs
        await settle()
        const step = speaker.changeVolume(5)
        await release()
        await Promise.all([sent, step])
        assert.deepEqual(device.told, ["setPlayerCmd:switchmode:optical", "setPlayerCmd:vol:65"])
    })
})

describe("what a speaker cannot do", () => {
    const LISTS = {
        EQGetList: '["Flat","R&B"]', getAudioInputCapbility: '{"audioInput":[{"mode":"wifi"},{"mode":"optical"}]}',
        getPresetInfo: '{"preset_num":1,"preset_list":[{"number":2,"name":"Radio"}]}', getStatusEx: '{"project":"WiiM_Pro_Plus"}',
    }
    const CANNOT = [["restart"], ["setInput", "HDMI"], ["setEqualiser", "Jazz"], ["playPreset", 1]]
    const CAN = [["setInput", "optical"], ["setInput", "WIFI"], ["setEqualiser", "R&B"], ["setEqualiser", ""], ["playPreset", 2], ["setOutput", "coaxial"], ["next"]]

    for (const [name, value] of CANNOT) it(`is not sent: ${name} ${value ?? ""}`, async () => {
        Object.assign(device.answers, LISTS)
        await speaker.read()
        assert.deepEqual([await speaker.supports(name, value), await speaker[name](value), device.told, seen.length], [false, false, [], 1])
    })
    it("leaves out nothing that it can do", async () => {
        Object.assign(device.answers, LISTS)
        for (const [name, value] of CAN) assert.deepEqual([await speaker.supports(name, value), await speaker[name](value)], [true, true], name)
        assert.equal(device.told.length, CAN.length)
    })
    it("knows that a speaker without presets has none", async () => {
        device.answers.getPresetInfo = '{ "preset_num": 0, "preset_list": [ ] }'
        assert.deepEqual([await speaker.playPreset(1), device.told], [false, []])
    })
    it("is tried when the speaker does not tell", async () => {
        for (const [name, value] of CANNOT) assert.deepEqual([await speaker.supports(name, value), await speaker[name](value)], [true, true], name)
        assert.equal(device.told.length, CANNOT.length)
    })
    it("depends on the model, which is asked for once", async () => {
        device.answers.getStatusEx = '{"project":"Other"}'
        assert.deepEqual([await speaker.restart(), await speaker.restart()], [true, true])
        assert.equal(device.asked.filter((question) => question === "getStatusEx").length, 1)
    })
    it("is not sent again once it was an unknown command, and shows no value then", async () => {
        await speaker.read()
        device.refusal = "unknown command"
        assert.deepEqual([await speaker.restart(), await speaker.restart(), await speaker.supports("restart")], [false, false, false])
        assert.deepEqual([await speaker.setMuted(true), await speaker.setMuted(true)], [false, false])
        assert.deepEqual(device.told, ["reboot", "setPlayerCmd:mute:1"])
        assert.deepEqual(seen.map(([, change]) => change), [null, { muted: true }, null])
    })
    it("is sent again after it only failed", async () => {
        device.refusal = '{"status":"Failed"}'
        await speaker.restart()
        await speaker.restart()
        assert.equal(device.told.length, 2)
    })
    it("throws for a command that does not exist", async () => {
        await assert.rejects(speaker.supports("restrat"), /no command "restrat"/)
        await assert.rejects(speaker.supports("toString"), /no command "toString"/)
    })
})

describe("a command", () => {
    it("shows its value at once, and reads again when the speaker has it", async () => {
        await speaker.read()
        const sent = speaker.setVolume(55)
        assert.equal(speaker.state.volume, 55)
        assert.equal(await sent, true)
        assert.deepEqual([device.told, reads(), seen], [["setPlayerCmd:vol:55"], 2, [[30, null], [55, { volume: 55 }]]])
    })
    it("drops a state that was asked for before it", async () => {
        await speaker.read()
        held = []
        speaker.read()
        await settle()
        const sent = speaker.setVolume(55)
        const old = held.shift()
        old()
        await settle()
        assert.equal(speaker.state.volume, 55)
        await release()
        await sent
        assert.deepEqual([speaker.state.volume, seen.map(([volume]) => volume)], [55, [30, 55]])
    })
    it("still gives a first state to who waits for it", async () => {
        held = []
        const first = speaker.read()
        await settle()
        const sent = speaker.setMuted(true)
        await release()
        await sent
        assert.equal((await first)?.muted, true)
    })
    it("leaves the reading to the last of several", async () => {
        await speaker.read()
        await Promise.all([speaker.setVolume(40), speaker.setVolume(50)])
        assert.deepEqual([speaker.state.volume, reads()], [50, 2])
    })
    it("does not read while a later one is on its way", async () => {
        await speaker.read()
        held = []
        const sent = [speaker.setVolume(40), speaker.setVolume(50)]
        await settle()
        held.shift()()
        await settle()
        assert.equal(reads(), 1)
        await release()
        await Promise.all(sent)
        assert.equal(reads(), 2)
    })
    it("that is not answered says so, and its value is not kept", async () => {
        await speaker.read()
        device.silent = true
        assert.equal(await speaker.setVolume(55), false)
        assert.equal(speaker.state, null)
    })
    it("shows what the speaker made of it", async () => {
        await speaker.read()
        await speaker.setRepeat("shuffle")
        assert.deepEqual([device.told, speaker.state.repeat], [["setPlayerCmd:loopmode:2"], "off"])
    })
    it("flips what is on or off, twice for two presses", async () => {
        await Promise.all([speaker.toggleMuted(), speaker.toggleMuted()])
        await speaker.toggleMuted()
        assert.deepEqual([device.told, speaker.state.muted], [["setPlayerCmd:mute:1", "setPlayerCmd:mute:0", "setPlayerCmd:mute:1"], true])
        const played = speaker.playPause()
        await Promise.resolve()
        await Promise.resolve()
        assert.equal(speaker.state.playing, false)
        await played
    })
    it("exists for everything that the speaker can do", async () => {
        for (const [name, value] of [["next"], ["previous"], ["playPreset", 6], ["setInput", "HDMI"], ["setEqualiser", "R&B"], ["setEqualiser", ""], ["setOutput", "optical"], ["setSleepTimer", 30], ["restart"]]) assert.equal(await speaker[name](value), true, name)
        assert.deepEqual(device.told, ["setPlayerCmd:next", "setPlayerCmd:prev", "MCUKeyShortClick:6", "setPlayerCmd:switchmode:HDMI", "EQLoad:R%26B", "EQOff", "setAudioOutputHardwareMode:1", "setShutdown:1800", "reboot"])
    })
    it("asks for the lists", async () => {
        Object.assign(device.answers, { EQGetList: '["Flat"]', getAudioInputCapbility: '{"audioInput":[{"mode":"wifi"}]}', getPresetInfo: '{"preset_list":[{"number":1,"name":"Radio","source":"TuneIn"}]}' })
        assert.deepEqual([await speaker.equalisers(), await speaker.inputs(), await speaker.presets()], [["Flat"], ["wifi"], [{ number: 1, name: "Radio", source: "TuneIn" }]])
    })
})

describe("steps of the volume", () => {
    it("are added up while the speaker has not answered", async () => {
        held = []
        const steps = [speaker.changeVolume(3), speaker.changeVolume(3)]
        await settle()
        await release()
        await Promise.all(steps)
        assert.deepEqual([device.told, reads()], [["setPlayerCmd:vol:36"], 2])
    })
    it("that come during a command follow it, without a read between", async () => {
        await speaker.read()
        held = []
        const first = speaker.changeVolume(5)
        await settle()
        const later = [speaker.changeVolume(5), speaker.changeVolume(5)]
        await release()
        assert.deepEqual(await Promise.all([first, ...later]), [true, true, true])
        assert.deepEqual([device.told, reads()], [["setPlayerCmd:vol:35", "setPlayerCmd:vol:45"], 2])
    })
    it("that come during the last read are not lost", async () => {
        await speaker.read()
        const first = speaker.changeVolume(5)
        while (reads() < 2) await Promise.resolve()
        const second = speaker.changeVolume(5)
        await Promise.all([first, second])
        assert.deepEqual(device.told, ["setPlayerCmd:vol:35", "setPlayerCmd:vol:40"])
    })
    it("stop at the end, and are told there too", async () => {
        device.player.vol = "99"
        await speaker.changeVolume(5)
        await speaker.changeVolume(5)
        assert.deepEqual(seen, [[99, null], [100, { volume: 100 }], [100, { volume: 100 }]])
    })
    it("start from a new state when the last is old", async () => {
        await speaker.read()
        device.player.vol = "60"
        time = 3000
        await speaker.changeVolume(-5)
        assert.deepEqual(device.told, ["setPlayerCmd:vol:55"])
    })
    it("are forgotten when the speaker is silent", async () => {
        device.silent = true
        assert.equal(await speaker.changeVolume(5), false)
        device.silent = false
        await speaker.changeVolume(1)
        assert.deepEqual(device.told, ["setPlayerCmd:vol:31"])
    })
    it("that wait for a command are forgotten when it is not answered", async () => {
        await speaker.read()
        device.silent = true
        held = []
        const steps = [speaker.changeVolume(5)]
        await settle()
        steps.push(speaker.changeVolume(20))
        await release()
        assert.deepEqual(await Promise.all(steps), [false, false])
        device.silent = false
        await speaker.changeVolume(1)
        assert.deepEqual(device.told, ["setPlayerCmd:vol:31"])
    })
    it("must be numbers", () => assert.rejects(speaker.changeVolume(undefined), /step must be a number/))
})
