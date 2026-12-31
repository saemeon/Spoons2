"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { stateOf, inputsOf, equalisersOf, presetsOf } = require("../../WiiM.spoon2/lib/answers.js")

const player = (over = {}) => JSON.stringify({ vol: "42", mute: "0", status: "play", mode: "31", loop: "4", ...over })

describe("a state from the answers", () => {
    it("has every value in the Spoon's words", () => {
        const answers = [
            player({ mute: "1", loop: "2" }), '{"metaData":{"title":" Blue in Green ","artist":"Bill Evans"}}',
            '{"EQStat":"On","Name":"Jazz","source_name":"wifi"}', '{"hardware":"3"}', "61",
        ]
        assert.deepEqual(stateOf(answers), {
            volume: 42, muted: true, playing: true, title: "Blue in Green", artist: "Bill Evans", source: "Spotify", input: "wifi",
            repeat: "shuffle", equaliser: "Jazz", output: "coaxial", sleepMinutes: 2,
        })
    })
    it("needs only the player's answer", () => {
        assert.deepEqual(stateOf([player({ mode: "10", status: "pause" }), "unknown command", "", "Failed", "unknown command"]), {
            volume: 42, muted: false, playing: false, title: "", artist: "", source: "Wi-Fi", input: "wifi",
            repeat: "off", equaliser: "", output: "", sleepMinutes: 0,
        })
    })
    it("is null without a volume", () => {
        assert.deepEqual([stateOf(["", "", "", "", ""]), stateOf(["unknown command"]), stateOf([player({ vol: "" })]), stateOf(["null"])], [null, null, null, null])
    })
    it("tells the input from the mode, else from the equaliser", () => {
        const input = (mode, name) => { const state = stateOf([player({ mode }), "", JSON.stringify({ source_name: name })]); return [state.input, state.source] }
        assert.deepEqual(input("40", "wifi"), ["line-in", "Line In"])
        assert.deepEqual(input("49", "HDMI"), ["HDMI", "HDMI"])
        assert.deepEqual(input("49", "toString"), ["wifi", "Wi-Fi"])
        assert.deepEqual(input("1", "wifi"), ["wifi", "AirPlay"])
    })
    it("leaves out the speaker's words for unknown", () => {
        const title = (text) => stateOf([player(), JSON.stringify({ metaData: { title: text } })]).title
        assert.deepEqual(["unknow", "Unknown", " ", "Unknown Pleasures"].map(title), ["", "", "", "Unknown Pleasures"])
    })
    it("counts loading as playing", () => {
        assert.deepEqual(["play", "loading", "stop", "pause"].map((status) => stateOf([player({ status })]).playing), [true, true, false, false])
    })
    it("knows each way to repeat, and none for another number", () => {
        assert.deepEqual(["0", "-1", "1", "2", "3", "4", "9"].map((loop) => stateOf([player({ loop })]).repeat), ["all", "all", "one", "shuffle", "shuffleOnce", "off", ""])
    })
    it("rounds the sleep timer up, and takes a negative one for off", () => {
        assert.deepEqual(["1", "60", "1800", "-1"].map((left) => stateOf([player(), "", "", "", left]).sleepMinutes), [1, 1, 30, 0])
    })
})

describe("the lists", () => {
    it("have the inputs a speaker tells, or all of them", () => {
        const all = ["wifi", "bluetooth", "line-in", "optical", "HDMI", "udisk"]
        assert.deepEqual(inputsOf('{"audioInput":[{"mode":"wifi"},{},{"mode":"HDMI"}]}'), ["wifi", "HDMI"])
        assert.deepEqual([inputsOf("unknown command"), inputsOf('{"audioInput":[]}')], [all, all])
    })
    it("have the equalisers", () => {
        assert.deepEqual([equalisersOf('["Flat","R&B"]'), equalisersOf("unknown command"), equalisersOf('{"a":1}')], [["Flat", "R&B"], [], []])
    })
    it("have the presets, with where each comes from", () => {
        const answer = '{"preset_num":2,"preset_list":[{"number":6,"name":"Night Radio","source":"TuneIn"},{"number":"7","name":"Mix","source":"unknow"}]}'
        assert.deepEqual(presetsOf(answer), [{ number: 6, name: "Night Radio", source: "TuneIn" }, { number: 7, name: "Mix", source: "" }])
        assert.deepEqual(presetsOf(""), [])
    })
})
