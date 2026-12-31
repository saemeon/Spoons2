"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { beatOf, untilBeat, tapping } = require("../../ScreenEffects.spoon2/lib/beat.js")
const { MOVES, dance, anyMoves } = require("../../ScreenEffects.spoon2/lib/kinds/human/dance.js")
const { lights } = require("../../ScreenEffects.spoon2/lib/lights.js")
const { changes, duration } = require("../../ScreenEffects.spoon2/lib/timeline.js")
const { SIZE, always, near, after, inSight } = require("./help.js")
const { seeded } = require("./box.js")

describe("a beat", () => {
    it("takes its share of a minute, and refuses what is no tempo", () => {
        near([beatOf(120), beatOf(40), beatOf(220)], [0.5, 1.5, 60 / 220])
        for (const wrong of [39, 221, NaN, undefined]) assert.throws(() => beatOf(/** @type {any} */ (wrong)), /is not a tempo, only 40 to 220 beats per minute/)
    })
    it("makes seconds longer until the next beat, but not if they end on one", () => {
        near([untilBeat(4.6, 0.5), untilBeat(4.5, 0.5), untilBeat(4.8, 0.6)], [5, 4.5, 4.8])
    })
    it("is found from eight taps, as a whole number", () => {
        const tap = tapping()
        // Seven times 0.47 seconds: 127.7 a minute
        assert.deepEqual(Array.from({ length: 8 }, (_, index) => tap(100 + index * 0.47)), [null, null, null, null, null, null, null, 128])
        // Then it counts anew.
        assert.equal(tap(104), null)
    })
    it("is counted anew after a pause, and not taken from taps that are too fast", () => {
        const tap = tapping()
        for (let index = 0; index < 5; index++) tap(index * 0.5)
        const late = Array.from({ length: 8 }, (_, index) => tap(4 + index * 0.6))
        assert.deepEqual([late.slice(0, 7).every((each) => each === null), late[7]], [true, 100])
        const fast = Array.from({ length: 8 }, (_, index) => tap(20 + index * 0.1))
        assert.equal(fast[7], null)
    })
})

describe("a dance", () => {
    it("does one move after the other, each for its beats", () => {
        // 2, 1 and 4 beats
        const { beats, gesture } = dance(["kick", "pump", "sway"])
        assert.equal(beats, 7)
        const { kick, pump, sway } = MOVES
        near([0.5, 2.5, 4].map((beat) => gesture(beat / 7)), [kick.gesture(0.25), pump.gesture(0.5), sway.gesture(0.25)])
    })
    it("fills the beats that it is for, with each move for four of them and never twice in a row", () => {
        for (let seed = 1; seed <= 20; seed++) {
            const names = anyMoves(seeded(seed), 32)
            assert.equal(dance(names).beats, 32)
            const bars = []
            for (let index = 0; index < names.length; index += 4 / MOVES[names[index]].beats) bars.push(names[index])
            assert.equal(bars.length, 8)
            assert.ok(bars.every((name, index) => name !== bars[index - 1]), bars.join())
        }
    })
})

describe("the light of a disco", () => {
    const parts = lights(SIZE, seeded(1), 120)

    it("moves on the beat until all is over, and leaves nothing behind", () => {
        // 10 beats to come, 32 to dance and 4 more, and 0.8 seconds to go
        near(duration(parts), 23.8)
        const beats = changes(parts).filter(({ curve, seconds }) => curve === "linear" && seconds === 0.5).map(({ at }) => at)
        near(beats, Array.from({ length: 46 }, (_, index) => index / 2))
        assert.equal(inSight(after(parts)).length, 0)
    })
    it("never flashes: what covers much of the screen gets brighter or darker slowly", () => {
        for (const bpm of [40, 120, 220]) for (const { element, steps } of [true, false].flatMap((hasBall) => lights(SIZE, always(0.5), bpm, { hasBall }))) {
            const alphaOf = ({ fillColor, fillGradientColors }) => (fillColor ?? fillGradientColors?.[0])?.alpha
            let alpha = alphaOf(element)
            for (const { seconds, to } of [...steps].sort((a, b) => a.at - b.at)) {
                const next = alphaOf(to)
                if (next === undefined) continue
                if (next !== alpha) assert.ok(seconds >= 0.8, `${bpm}: ${alpha} to ${next} in ${seconds}`)
                alpha = next
            }
        }
    })
    it("lets the ball turn: each mirror shows with a beat what the one beside it showed", () => {
        // The last row of eleven mirrors
        const [one, other] = parts.slice(-11)
        const shown = ({ steps }) => steps.filter(({ to }) => to.fillColor).map(({ to }) => to.fillColor.hex)
        assert.deepEqual(shown(one).slice(1), shown(other).slice(0, -1))
    })
})
