// A lawnmower that someone pushes.

"use strict"

const { oval } = require("../sprites/outline.js")

/** @typedef {import("../sprites/outline.js").Corner} Corner */

const WHEELS = [44, 88]

/** @type {import("./things.js").Thing} */
const mower = {
    limbs: () => [
        { name: "m-bag", color: "#4c5a4a" }, { name: "m-deck", color: "#d3362d" }, { name: "m-engine", color: "#2b2d35" }, { name: "m-cap", color: "#c9ccd4" }, { name: "m-bar", color: "#3a3d47", sharp: true },
        ...WHEELS.flatMap((_, index) => [{ name: `m-wheel${index}`, color: "#1a1b20" }, { name: `m-hub${index}`, color: "#e8b43a" }, { name: `m-spoke${index}`, color: "#1a1b20", sharp: true }]),
    ],
    use(phase, { near: [x, y] }) {
        // The hands are on the bar, and all of it shakes a little.
        const shakes = 0.7 * Math.sin(12 * Math.PI * phase)
        const spoke = (at) => {
            const [cos, sin] = [Math.cos(4 * Math.PI * phase), Math.sin(4 * Math.PI * phase)]
            return [[-7, -1.2], [7, -1.2], [7, 1.2], [-7, 1.2]].map(([a, b]) => [at + a * cos - b * sin, -9 + a * sin + b * cos])
        }
        return {
            far: [42, 78], near: [40, 76], lean: 0,
            frame: {
                "m-bar": [[x + 24, y + 13], [x + 29, y + 13], [58, -20], [52, -20]],
                "m-bag": [[27, -13], [28, -32], [38, -36], [52, -31], [52, -12]].map(([a, b]) => [a, b + shakes]),
                "m-deck": [[44, -10], [45, -21], [58, -25], [80, -24], [98, -15], [98, -8], [44, -7]],
                "m-engine": [[58, -23], [58, -36], [66, -39], [78, -37], [80, -23]].map(([a, b]) => [a, b + shakes]), "m-cap": oval([68, -39 + shakes], 8, 3),
                ...Object.fromEntries(WHEELS.flatMap((at, index) => [[`m-wheel${index}`, oval([at, -9], 9, 9)], [`m-hub${index}`, oval([at, -9], 4.5, 4.5)], [`m-spoke${index}`, spoke(at)]])),
            },
        }
    },
}

module.exports = { mower }
