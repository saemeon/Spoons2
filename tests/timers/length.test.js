"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { readLength, describeLength, clock } = require("../../Timers.spoon2/lib/length.js")

const NOW = new Date(2026, 0, 15, 14, 0, 0).getTime()
const seconds = (text) => readLength(text, NOW)?.seconds ?? null
const name = (text) => readLength(text, NOW)?.name

describe("a length", () => {
    it("is read as people write it", () => {
        const expected = {
            "10": 600, "10 min": 600, "10m": 600, "10 Minutes": 600, "1,5": 90, "1h 30m": 5400, "1h30": 5400, "1h30m": 5400, "1.5 hours": 5400, "2 hrs": 7200,
            "90s": 90, "1 min 30 sec": 90, "1:30": 90, "1:30:00": 5400, "  5  ": 300, "168h": 604800,
        }
        assert.deepEqual(Object.fromEntries(Object.keys(expected).map((text) => [text, seconds(text)])), expected)
    })
    it("is a time of day, today or tomorrow", () => {
        // It is 14:00.
        assert.deepEqual(["at 15:30", "at 3pm", "at 9 am", "at 14:00", "at 12 am", "At 23"].map(seconds), [5400, 3600, 19 * 3600, 24 * 3600, 10 * 3600, 9 * 3600])
    })
    it("has the name after it, or is the name itself", () => {
        const texts = ["10 min tea", "10 mugs", "10 männer", "1h 30 eggs", "at 15:30 call Anna", "5 min 5 eggs", "90s", "at 15:30", "1:30"]
        assert.deepEqual(texts.map(name), ["tea", "mugs", "männer", "30 eggs", "call Anna", "5 eggs", "1 min 30 s", "at 15:30", "1 min 30 s"])
        assert.deepEqual([seconds("10 mugs"), seconds("1h 30 eggs")], [600, 3600])
    })
    it("is nothing for other texts", () => {
        for (const text of ["", "tea", "tea 10", "0", "0 min", "1:75", "at 25", "at 13pm", "at 0am", "at tea", "10min,", "169h", "-5", "10tea"]) assert.equal(readLength(text, NOW), null, text)
    })
})

it("a length and the time left are written", () => {
    assert.deepEqual([600, 5400, 90, 3601].map(describeLength), ["10 min", "1 h 30 min", "1 min 30 s", "1 h 1 s"])
    assert.deepEqual([5, 90, 3599, 3600, 5405].map(clock), ["0:05", "1:30", "59:59", "1:00:00", "1:30:05"])
})
