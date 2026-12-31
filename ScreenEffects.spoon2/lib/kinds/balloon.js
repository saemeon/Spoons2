// A balloon on a string. Its middle is at 0, 0.

"use strict"

const { oval } = require("../sprites/outline.js")

const ROUND = [[0, 44], [-20, 28], [-34, 4], [-32, -22], [-16, -42], [0, -46], [16, -42], [32, -22], [34, 4], [20, 28]]
const SHREDS = 9

/** Pieces that are at the middle of the balloon until it bursts. */
const shreds = (phase, size) => Object.fromEntries(Array.from({ length: SHREDS }, (_, index) => {
    const angle = 2 * Math.PI * index / SHREDS
    const [far, turn] = [22 + 70 * (1 - (1 - phase) ** 2), angle + 3 * phase]
    const [x, y] = [far * Math.cos(angle), far * Math.sin(angle) + 40 * phase ** 2]
    return [`shred${index}`, [[-11, -4], [2, -8], [12, 1], [-3, 7]].map(([a, b]) => [x + size * (a * Math.cos(turn) - b * Math.sin(turn)), y + size * (a * Math.sin(turn) + b * Math.cos(turn))])]
}))

function whole(phase, size) {
    const swings = 5 * Math.sin(2 * Math.PI * phase)
    const all = {
        string: [[-0.8, 50], [swings * 0.6 - 0.8, 80], [-swings - 0.8, 120], [-swings + 0.8, 120], [swings * 0.6 + 0.8, 80], [0.8, 50]],
        knot: [[-6, 52], [0, 42], [6, 52]], round: ROUND, shine: oval([-14, -20], 6, 11),
    }
    return Object.fromEntries(Object.entries(all).map(([name, points]) => [name, points.map(([x, y]) => [x * size, y * size])]))
}

/** @type {import("../sprites/sprite.js").Look} */
const balloon = {
    limbs: [{ name: "string", color: "#8a8f9c" }, { name: "knot", shade: 0.8, sharp: true }, { name: "round" }, { name: "shine", color: "#ffffff" }, ...Array.from({ length: SHREDS }, (_, index) => ({ name: `shred${index}`, shade: index % 2 ? 0.88 : 1 }))],
    size: [0.95, 1.45], colors: ["#ff5e5b", "#ffc145", "#3ddc97", "#4d9de0", "#b07bff", "#ff8fd2"],
    animations: {
        rise: { frames: (phase) => ({ ...whole(phase, 1), ...shreds(0, 0.01) }), duration: 2.6 },
        // The shreds get smaller until they are gone.
        pop: { frames: (phase) => ({ ...whole(0, 0.01), ...shreds(phase, Math.max(0.01, 1 - phase ** 3)) }), duration: 0.36 },
    },
}

module.exports = { balloon }
