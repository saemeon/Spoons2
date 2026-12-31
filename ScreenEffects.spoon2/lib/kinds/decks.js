// The place of a DJ: headphones, a desk with two records, and a stage on wheels with loudspeakers.

"use strict"

const { oval } = require("../sprites/outline.js")

/** @typedef {import("../sprites/outline.js").Corner} Corner */

/** @returns {Corner[]} */
const box = (left, top, right, bottom) => [[left, top], [right, top], [right, bottom], [left, bottom]]

// The top of the desk, and the lower edge of the stage under the feet
const TOP = -53
const GROUND = 112
const SPEAKERS = [-52, 100]
const WHEELS = [-40, 88]

/** @type {Record<string, Corner[]>} */
const STILL = {
    ...Object.fromEntries(SPEAKERS.map((x, index) => [`speaker${index}`, box(x - 17, -92, x + 17, 2)])),
    ...Object.fromEntries(WHEELS.map((x, index) => [`wheel${index}`, oval([x, GROUND - 9], 11, 11)])),
    ...Object.fromEntries(WHEELS.map((x, index) => [`hub${index}`, oval([x, GROUND - 9], 4, 4)])),
    stage: box(-72, 0, 120, GROUND - 14), edge: box(-75, -2, 123, 7), stripe: box(-72, 42, 120, 52),
    desk: box(12, TOP + 3, 78, 0), plate: box(8, TOP, 82, TOP + 6),
    ...Object.fromEntries([28, 62].map((x, index) => [`record${index}`, oval([x, TOP - 1.5], 13, 2.6)])),
}

/** @type {import("./things.js").Thing} */
const decks = {
    limbs: () => [
        { name: "band", color: "#22242b", sharp: true }, { name: "cup", color: "#ff5e5b" },
        ...[0, 1].flatMap((index) => [{ name: `speaker${index}`, color: "#1b1d24", sharp: true }, { name: `low${index}`, color: "#4a5060" }, { name: `high${index}`, color: "#4a5060" }]),
        ...[0, 1].flatMap((index) => [{ name: `wheel${index}`, color: "#15161b" }, { name: `hub${index}`, color: "#8e99aa" }]),
        { name: "stage", color: "#2c2440", sharp: true }, { name: "stripe", color: "#ff8fd2", sharp: true }, { name: "edge", color: "#ffc145", sharp: true },
        { name: "desk", color: "#3a3f4d", sharp: true }, { name: "plate", color: "#59607a", sharp: true },
        { name: "record0", color: "#0e0f13" }, { name: "record1", color: "#0e0f13" },
    ],
    // A round takes two beats: the far hand and the loudspeakers go with each beat, and the near hand moves
    // a record to and fro.
    use(phase, { mouth, ear }) {
        const pulse = 0.5 + 0.5 * Math.cos(4 * Math.PI * phase)
        const scratch = Math.sin(8 * Math.PI * phase) * Math.sin(Math.PI * phase)
        const size = mouth[0] - ear[0]
        return {
            far: [142 + 14 * pulse, 168 + 8 * pulse], near: [36 + 7 * scratch, 84],
            frame: {
                ...STILL,
                band: box(ear[0] - 1.5, ear[1] - size * 1.18, ear[0] + 1.5, ear[1]), cup: oval(ear, size * 0.36, size * 0.42),
                ...Object.fromEntries(SPEAKERS.flatMap((x, index) => [[`low${index}`, oval([x, -30], 11 + 2.5 * pulse, 11 + 2.5 * pulse)], [`high${index}`, oval([x, -68], 7 + 1.5 * pulse, 7 + 1.5 * pulse)]])),
            },
        }
    },
}

module.exports = { decks }
