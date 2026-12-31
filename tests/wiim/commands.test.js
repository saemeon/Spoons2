"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { commands } = require("../../WiiM.spoon2/lib/commands.js")

describe("the commands", () => {
    it("say what WiiM's document says", () => {
        assert.deepEqual([commands.playPause(), commands.next(), commands.previous(), commands.restart()], ["setPlayerCmd:onepause", "setPlayerCmd:next", "setPlayerCmd:prev", "reboot"])
        assert.deepEqual([commands.muted(true), commands.muted(false), commands.input("line-in"), commands.preset(6)], ["setPlayerCmd:mute:1", "setPlayerCmd:mute:0", "setPlayerCmd:switchmode:line-in", "MCUKeyShortClick:6"])
        assert.deepEqual(["optical", "lineOut", "coaxial"].map(commands.output), [1, 2, 3].map((number) => `setAudioOutputHardwareMode:${number}`))
    })
    it("set the repeat with the number that a speaker answers for it, not with the document's", () => {
        assert.deepEqual(["off", "all", "one", "shuffle", "shuffleOnce"].map(commands.repeat), [4, 0, 1, 2, 3].map((number) => `setPlayerCmd:loopmode:${number}`))
    })
    it("keep the volume within 0 and 100, in whole numbers", () => {
        assert.deepEqual([-5, 33.4, 130].map(commands.volume), ["setPlayerCmd:vol:0", "setPlayerCmd:vol:33", "setPlayerCmd:vol:100"])
    })
    it("write an equaliser's name so that it stays one value, and none as off", () => {
        assert.deepEqual([commands.equaliser("R&B"), commands.equaliser("")], ["EQLoad:R%26B", "EQOff"])
    })
    it("give the sleep timer in seconds, and -1 for off", () => {
        assert.deepEqual([30, 0.5, 0, -3].map(commands.sleepMinutes), ["setShutdown:1800", "setShutdown:30", "setShutdown:-1", "setShutdown:-1"])
    })
    it("throw for a value that no speaker takes", () => {
        assert.throws(() => commands.volume(NaN), /volume must be a number/)
        assert.throws(() => commands.sleepMinutes(undefined), /sleep timer must be a number/)
        assert.throws(() => commands.repeat("random"), /"random" cannot be set as the repeat/)
        assert.throws(() => commands.output("toString"), /"toString" cannot be set as the output/)
    })
})
