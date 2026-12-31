// The parts that need no Hammerspoon.

"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { createReader } = require("../../VoiceInput.spoon2/lib/messages.js")
const { createPause } = require("../../VoiceInput.spoon2/lib/pause.js")
const { createGuard } = require("../../VoiceInput.spoon2/lib/drawing/report.js")
const { frameOn, draw } = require("../../VoiceInput.spoon2/lib/panel.js")
const { readOptions } = require("../../VoiceInput.spoon2/lib/options.js")

describe("what the program prints", () => {
    it("is read line by line, also when a line comes in pieces", () => {
        const read = createReader()
        assert.deepEqual(read('{"listening":true}\n{"live":"To'), [{ kind: "listening" }])
        assert.deepEqual(read("ggle"), [])
        assert.deepEqual(read('"}\n'), [{ kind: "live", text: "Toggle" }])
    })
    it("gives the text without spaces around it, and its other readings", () => {
        const read = createReader()
        assert.deepEqual(read('{"text":" K\\u00fcche ","guesses":["K\\u00fcche","Kirche"]}\n'), [{ kind: "result", text: "Küche", guesses: ["Küche", "Kirche"] }])
        assert.deepEqual(read('{"text":""}\n{"error":"no"}\n'), [{ kind: "result", text: "", guesses: [] }, { kind: "error", message: "no" }])
    })
    it("leaves out what is no message", () => {
        assert.deepEqual(createReader()('warning\n\nnull\n7\n{}\n{"live":3}\n{"live":""}\n'), [{ kind: "live", text: "" }])
    })
})

describe("the pause after speaking", () => {
    it("is over when nothing new came for so long", () => {
        const pause = createPause()
        pause.hear("open", 1000)
        assert.equal(pause.isOver(1.2, 2199), false)
        assert.equal(pause.isOver(1.2, 2200), true)
        pause.hear("open", 2100)
        assert.equal(pause.isOver(1.2, 2200), true)
        pause.hear("open Safari", 2100)
        assert.equal(pause.isOver(1.2, 2200), false)
    })
    it("does not begin before the first word, and never ends with 0", () => {
        const pause = createPause()
        pause.hear("", 0)
        assert.equal(pause.isOver(1.2, 90000), false)
        pause.hear("open", 0)
        assert.equal(pause.isOver(0, 90000), false)
    })
})

describe("the drawing", () => {
    const COLORS = { background: "#BABABA", border: "#B0B0B0", shadow: "#5AD5AD", text: "#7E7E7E", dim: "#D1D1D1" }
    it("is in the middle, 120 points above the lower edge, with 40 for the shadow", () => {
        // 100 + (1000 - 560) / 2 - 40, and 50 + 800 - 64 - 120 - 40
        assert.deepEqual(frameOn({ x: 100, y: 50, w: 1000, h: 800 }), { x: 280, y: 626, w: 640, h: 144 })
    })
    it("has a red dot only while the microphone is on", () => {
        const shows = (phase, text = "") => { const [, dot, words] = draw({ phase, text }, COLORS); return [dot.fillColor, words.text, words.textColor] }
        assert.deepEqual(shows("starting"), ["#D1D1D1", "…", "#D1D1D1"])
        assert.deepEqual(shows("listening"), ["#FF453A", "Speak now", "#D1D1D1"])
        assert.deepEqual(shows("listening", "open"), ["#FF453A", "open", "#7E7E7E"])
        assert.deepEqual(shows("finishing", "open"), ["#D1D1D1", "open", "#7E7E7E"])
    })
    it("is a panel in the colours of the theme, with the dot and the text on the middle of its height", () => {
        const [panel, dot, words] = draw({ phase: "listening", text: "open" }, COLORS)
        assert.deepEqual([panel.fillColor, panel.strokeColor, panel.shadow.color], ["#BABABA", "#B0B0B0", "#5AD5AD"])
        assert.deepEqual(panel.frame, { x: 40, y: 40, w: 560, h: 64 })
        // 40 + 32 is the middle of the panel.
        for (const { frame } of [dot, words]) assert.equal(frame.y + frame.h / 2, 72)
        assert.equal(words.textLineBreak, "truncateHead")
    })
})

describe("the options", () => {
    it("have defaults, also for those that are undefined", () => {
        const defaults = { languages: ["en_US"], silence: 1.2, longest: 30, display: true, theme: "Amber", escape: true }
        assert.deepEqual(readOptions({}), defaults)
        assert.deepEqual(readOptions({ silence: undefined, escape: false }), { ...defaults, escape: false })
    })
    it("are refused when they are unknown or wrong", () => {
        for (const [given, message] of [
            [{ language: "en_US" }, /no option "language"/],
            [{ languages: "en_US" }, /"languages" must be: array/],
            [{ languages: [] }, /"languages" must be a list/],
            [{ languages: [1] }, /"languages" must be a list/],
            [{ silence: -1 }, /"silence" must be 0 or more/],
            [{ longest: 0 }, /"longest" must be more than 0/],
            [{ onText: "x" }, /"onText" must be: function/],
        ]) assert.throws(() => readOptions(given), message)
    })
})

describe("the guard", () => {
    it("names a mistake once and gives nothing", () => {
        const written = []
        const { guard } = createGuard("VoiceInput", (message) => written.push(message))
        const fails = () => { throw new Error("broken") }
        assert.equal(guard("onText", fails), undefined)
        guard("onText", fails)
        assert.equal(guard("onText", () => 5), 5)
        assert.deepEqual(written, ["[VoiceInput] onText: broken"])
    })
})
