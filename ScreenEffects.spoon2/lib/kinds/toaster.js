// A toaster that flies with the wings of a bee, and toast that flies beside it.

"use strict"

const { oval, bones } = require("../sprites/outline.js")

/** @typedef {import("../sprites/outline.js").Corner} Corner */

const TOAST = [[-15, 14], [-16, -6], [-19, -12], [-12, -19], [0, -20], [12, -19], [19, -12], [16, -6], [15, 14]]
const placed = (points, x, y, size = 1) => points.map(([a, b]) => [x + a * size, y + b * size])

/** A wing around its root, `up` degrees over the back. */
function wing([x, y], up, long) {
    return bones([x, y], 9, [[long * 0.55, 180 + up, 27], [long * 0.45, 186 + up, 11]])
}

function fly(phase) {
    const beat = 34 * Math.sin(2 * Math.PI * phase * 3)
    // The toast looks out, and goes down again.
    const pops = 13 * Math.max(0, Math.sin(2 * Math.PI * phase))
    const bobs = 3 * Math.sin(2 * Math.PI * phase)
    const all = {
        farWing: wing([6, -26], -38 - beat, 52),
        toast: placed(TOAST, 4, -30 - pops, 0.95), crumb: placed(TOAST, 4, -30 - pops, 0.74),
        foot0: [[-26, 24], [-14, 24], [-16, 31], [-24, 31]], foot1: [[16, 24], [28, 24], [26, 31], [18, 31]],
        body: [[-38, 22], [-39, -10], [-32, -24], [-16, -28], [18, -28], [34, -24], [41, -10], [40, 22], [24, 27], [-22, 27]],
        band: [[-39, 8], [40, 8], [40, 17], [-39, 17]], slot: [[-22, -27.5], [28, -27.5], [26, -23], [-20, -23]],
        lever: oval([41, -4 - pops * 0.5], 5, 3.5), eye0: oval([14, -7], 4.2, 5.4), eye1: oval([29, -7], 4.2, 5.4), pupil0: oval([16, -6.5], 2, 2.8), pupil1: oval([31, -6.5], 2, 2.8),
        smile: [[17, 2], [22, 5], [28, 2], [22, 7.5]], shine: [[-31, -3], [-29, -16], [-21, -20], [-25, -10]],
        nearWing: wing([-10, -24], -20 - beat, 56),
    }
    return Object.fromEntries(Object.entries(all).map(([name, points]) => [name, points.map(([x, y]) => [x, y + bobs])]))
}

/** @type {import("../sprites/sprite.js").Look} */
const toaster = {
    limbs: [
        { name: "farWing", color: "#bfe0ee" }, { name: "toast", color: "#a8642c" }, { name: "crumb", color: "#f0c887" }, { name: "foot0", color: "#2a2c33", sharp: true }, { name: "foot1", color: "#2a2c33", sharp: true },
        { name: "body" }, { name: "band", shade: 0.8, sharp: true }, { name: "slot", color: "#2a2c33", sharp: true }, { name: "lever", color: "#2a2c33" }, { name: "shine", color: "#ffffff" },
        ...[0, 1].flatMap((index) => [{ name: `eye${index}`, color: "#ffffff" }, { name: `pupil${index}`, color: "#1b1c22" }]), { name: "smile", color: "#1b1c22" }, { name: "nearWing", color: "#dff2fa" },
    ],
    size: [1.1, 1.7], colors: ["#e4574c", "#46a8a0", "#f0b23e", "#6f86c9", "#e98bab"],
    animations: { fly: { frames: fly, duration: 1.1 } },
}

const toast = /** @type {import("../sprites/sprite.js").Look} */ ({
    limbs: [{ name: "far", color: "#dff2fa" }, { name: "crust", color: "#a8642c" }, { name: "crumb", color: "#f0c887" }, { name: "butter", color: "#fff0a6" }, { name: "near", color: "#dff2fa" }],
    size: [1, 1.4], colors: ["#a8642c"],
    animations: { fly: { duration: 0.8, frames: (phase) => {
        const beat = 32 * Math.sin(6 * Math.PI * phase)
        return { far: wing([10, -8], -46 - beat, 34), crust: TOAST, crumb: placed(TOAST, 0, 0, 0.78), butter: [[-6, -7], [6, -8], [7, 3], [-5, 4]], near: wing([-10, -8], 20 + beat, 34) }
    } } },
})

module.exports = { toaster, toast }
