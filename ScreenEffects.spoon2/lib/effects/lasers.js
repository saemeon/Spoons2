// Thin beams of light sweep over a dark screen from its lower corners. They move slowly and never flash, as fast
// flashing can harm.

"use strict"

const { COLORS, many, between, color } = require("../shapes.js")

const BEAMS = 8
const STEP = 1.6
const STEPS = 6
const FADE = 0.9

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @returns {import("../timeline.js").Part[]}
 */
function lasers({ w, h }, random) {
    const end = STEP * STEPS
    const shown = (look) => [{ at: 0.2, seconds: FADE, to: look(1) }, { at: end - FADE, seconds: FADE, to: look(0) }]
    const veil = (share) => ({ fillColor: color("#05030f", 0.6 * share) })
    const dark = { element: { type: "rectangle", action: "fill", ...veil(0) }, steps: shown(veil) }
    const beams = [1, -1].flatMap((side) => many(BEAMS, (index) => {
        const from = side > 0 ? 0 : w
        const [middle, swings, phase] = [0.3 + 1.05 * index / BEAMS, between(random, 0.15, 0.32), random() * 2 * Math.PI]
        const long = 1.3 * Math.hypot(w, h)
        // Turned around the corner. The beam points up, and is turned to the middle of the screen.
        const place = (step) => {
            const angle = side * (middle + swings * Math.sin(phase + step * 0.9))
            return { transformation: { m11: Math.cos(angle), m12: Math.sin(angle), m21: -Math.sin(angle), m22: Math.cos(angle), tX: from, tY: h } }
        }
        const steps = many(STEPS, (step) => ({ at: step * STEP, seconds: STEP, curve: /** @type {const} */ ("linear"), to: place(step + 1) }))
        const hex = COLORS[(index + (side > 0 ? 0 : 3)) % COLORS.length]
        // A wide faint one, and a thin bright one in it
        return [[h * 0.022, hex, 0.28], [h * 0.005, "#ffffff", 0.85]].map(([wide, tint, alpha]) => {
            const look = (share) => ({ fillColor: color(tint, Number(alpha) * share) })
            const half = Number(wide) / 2
            return { element: { type: "segments", action: "fill", closed: true, coordinates: [{ x: -half * 0.3, y: 0 }, { x: half * 0.3, y: 0 }, { x: half, y: -long }, { x: -half, y: -long }], ...look(0), ...place(0) }, steps: [...shown(look), ...steps] }
        })
    }).flat())
    return [dark, ...beams]
}

module.exports = lasers
