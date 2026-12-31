"use strict"

// A box that walks and stops, and a hat on it that lies still.
const BOX = [[0, 0], [10, 0], [10, -10], [0, -10]]

/** @type {import("../../ScreenEffects.spoon2/lib/actors/actor.js").Kind} */
const KIND = {
    limbs: [{ name: "box" }, { name: "hat", color: "#ff0000" }],
    size: 1, colors: ["#406080"],
    animations: {
        walk: { frames: [{ box: BOX, hat: BOX }, { box: BOX.map(([x, y]) => [x + 4, y]), hat: BOX }], duration: 2 },
        stop: { frames: [{ box: BOX, hat: BOX }], duration: 1 },
    },
    states: {
        walk: { animation: "walk", speed: 100, lasts: 3, next: ["stop"] },
        stop: { animation: "stop", speed: 0, lasts: 1, next: ["walk", "stop"] },
    },
}

/** Numbers from 0 to 1 that look random, but are the same each time. */
function seeded(seed) {
    let state = seed * 7919
    return () => (state = (state * 48271) % 2147483647) / 2147483647
}

module.exports = { BOX, KIND, seeded }
