"use strict"

const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const confetti = require("../../ScreenEffects.spoon2/lib/effects/confetti.js")
const { SIZE, always, near, after, inSight } = require("./help.js")

describe("confetti", () => {
    it("flies from the lower corners up and to the middle, in turns from the left and the right", () => {
        const [left, right] = confetti(SIZE, always(0.5))
        // 0.3 of the width from its side, up to 0.3 of the height, and 40 below the screen
        near([left.element.frame, ...left.steps.map(({ to }) => to.frame)], [{ x: 0, y: 500, w: 10, h: 14 }, { x: 300, y: 150, w: 10, h: 14 }, { x: 300, y: 540, w: 10, h: 14 }])
        near([right.element.frame, ...right.steps.map(({ to }) => to.frame)], [{ x: 1000, y: 500, w: 10, h: 14 }, { x: 700, y: 150, w: 10, h: 14 }, { x: 700, y: 540, w: 10, h: 14 }])
    })
    it("turns while it flies, by 0.3 of the whole on the way up", () => {
        const [piece] = confetti(SIZE, always(0))
        near(piece.steps.map(({ at, seconds, to }) => [at, seconds, to.rotation]), [[0, 0.7, -216], [0.7, 2.2, -720]])
    })
    it("ends out of sight", () => {
        for (const number of [0, 0.5, 0.999]) assert.deepEqual(inSight(after(confetti(SIZE, always(number)))), [])
    })
})
