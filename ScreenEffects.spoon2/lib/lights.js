// Coloured light over a dark screen, all on the beat: that of a disco, where a ball comes down and turns, or that
// of a concert, from lamps along the upper edge.
// The light moves and changes its colour, but never flashes, as fast flashing can harm.

"use strict"

const { COLORS, many, between, choose, around, color } = require("./shapes.js")
const { beatOf, untilBeat, COME, DANCE } = require("./beat.js")
const { sharp } = require("./sprites/outline.js")

/** @typedef {import("./timeline.js").Part} Part */

const BEAMS = 7
const SPOTS = 24
const ROWS = 9
const COLUMNS = 11
// The colours of a mirror: mostly silver, and some light of the lamps
const MIRRORS = ["#ffffff", "#e6ebf2", "#b9c2cf", "#8e99aa", "#6d788a", "#d3dae4", "#a3aebd", ...COLORS]

const polygon = (points, look) => ({ type: "segments", action: "fill", closed: true, coordinates: sharp(points), ...look })
const at = (x, y) => ({ transformation: { m11: 1, m12: 0, m21: 0, m22: 1, tX: x, tY: y } })
/** Turned around its own 0, 0, which is at a point. */
const turned = ({ x, y }, angle) => ({ transformation: { m11: Math.cos(angle), m12: Math.sin(angle), m21: -Math.sin(angle), m22: Math.cos(angle), tX: x, tY: y } })

/**
 * @param {{ w: number, h: number }} size
 * @param {() => number} random
 * @param {number} bpm
 * @param {{ hasBall?: boolean }} [options]
 * @returns {Part[]}
 */
function lights({ w, h }, random, bpm, { hasBall = true } = {}) {
    const beat = beatOf(bpm)
    const count = Math.round(untilBeat(COME, beat) / beat) + DANCE + 4
    const end = count * beat
    const ball = { x: w / 2, y: h * 0.2 }
    const radius = h * 0.085
    const show = { at: 0.8, seconds: 0.8 }
    const hide = { at: end, seconds: 0.8 }

    /** Goes over to a new look with each beat, or with each few of them. @returns {Part["steps"]} */
    const steps = (every, look) => many(Math.floor(count / every), (index) => ({ at: index * every * beat, seconds: every * beat, curve: "linear", to: look(index + 1) }))

    const veil = (alpha) => ({ fillColor: color("#0a0618", alpha) })
    /** @type {Part} */
    const dark = { element: { type: "rectangle", action: "fill", ...veil(0) }, steps: [{ at: 0, seconds: 1, to: veil(0.62) }, { ...hide, to: veil(0) }] }

    // Light that is seen from `show` to `hide`, and has another colour every four beats
    const colours = (first, alpha, look) => [
        { ...show, to: look(COLORS[first % COLORS.length], alpha) },
        ...many(Math.floor((count - 4) / 4), (index) => ({ at: (index + 1) * 4 * beat, seconds: beat, to: look(COLORS[(first + index + 1) % COLORS.length], alpha) })).filter(({ at: start }) => start >= show.at + show.seconds),
        { ...hide, to: look(COLORS[first % COLORS.length], 0) },
    ]

    /** @returns {Part} */
    const beam = (index) => {
        const long = Math.hypot(w, h)
        const wide = long * between(random, 0.05, 0.08)
        const look = (hex, alpha) => ({ fillColor: color(hex, alpha) })
        const phase = random() * 2 * Math.PI
        // From the ball to all sides, or from lamps in a row, so that they cross
        const off = index - (BEAMS - 1) / 2
        const [from, middle] = hasBall ? [ball, off * 0.42] : [{ x: w / 2 + off * w / BEAMS, y: 0 }, off * 0.12]
        const angle = (number) => turned(from, middle + 0.36 * Math.sin(phase + number * Math.PI / 4))
        return { element: polygon([[-3, 0], [3, 0], [wide, long], [-wide, long]], { ...look(COLORS[index % COLORS.length], 0), ...angle(0) }), steps: [...steps(1, angle), ...colours(index, 0.17, look)] }
    }

    /** A spot of light that goes around, as those of a mirror do. @returns {Part} */
    const spot = (index) => {
        const size = h * between(random, 0.05, 0.13)
        const [x, y] = [w * between(random, 0.05, 0.95), h * between(random, 0.1, 0.95)]
        const [across, up, phase] = [w * between(random, 0.05, 0.14), h * between(random, 0.03, 0.09), random() * 2 * Math.PI]
        const look = (hex, alpha) => ({ fillGradientColors: [color(hex, alpha), color(hex, alpha * 0.75), color(hex, 0)] })
        const place = (number) => ({ frame: around({ x: x + across * Math.cos(phase + number * Math.PI / 8), y: y + up * Math.sin(phase + number * Math.PI / 8) }, size) })
        return { element: { type: "oval", action: "fill", fillGradient: "radial", ...look(COLORS[index % COLORS.length], 0), ...place(0) }, steps: [...steps(2, (number) => place(2 * number)), ...colours(index, 0.5, look)] }
    }

    const above = at(ball.x, -radius * 1.6)
    const hanging = at(ball.x, ball.y)
    /** What belongs to the ball comes down and goes up with it. @returns {Part} */
    const part = (points, look, more = []) => ({ element: polygon(points, { ...look, ...above }), steps: [{ at: 0, seconds: 1, curve: "easeOut", to: hanging }, { ...hide, curve: "easeIn", to: above }, ...more] })

    // The mirrors stay where they are, and what they show goes on by one of them with each beat. So the
    // ball seems to turn.
    const shown = many(ROWS, () => many(COLUMNS * 3, () => choose(random, MIRRORS)))
    const mirror = (row, column) => {
        const [top, bottom] = [row, row + 1].map((each) => Math.PI * (each / ROWS - 0.5))
        const [left, right] = [column, column + 1].map((each) => Math.PI * (each / COLUMNS - 0.5))
        const corner = (up, side) => [radius * Math.cos(up) * Math.sin(side), radius * Math.sin(up)]
        const gap = 0.012
        const look = (number) => ({ fillColor: color(shown[row][(column + number) % (COLUMNS * 3)], 1) })
        return part([corner(top + gap, left + gap), corner(top + gap, right - gap), corner(bottom - gap, right - gap), corner(bottom - gap, left + gap)], look(0), steps(1, look))
    }
    const round = many(40, (index) => [radius * 1.02 * Math.cos(index * Math.PI / 20), radius * 1.02 * Math.sin(index * Math.PI / 20)])
    const glow = (alpha) => ({ fillGradientColors: [color("#ffffff", alpha), color("#cfd8ff", alpha * 0.5), color("#cfd8ff", 0)] })

    const light = [dark, ...many(BEAMS, beam), ...many(hasBall ? SPOTS : SPOTS / 2, spot)]
    if (!hasBall) return light
    return [
        ...light,
        { element: { type: "oval", action: "fill", fillGradient: "radial", ...glow(0), frame: around(ball, radius * 5) }, steps: [{ ...show, to: glow(0.4) }, { ...hide, to: glow(0) }] },
        part([[-1, 0], [1, 0], [1, -ball.y - radius], [-1, -ball.y - radius]], { fillColor: color("#9aa3b2", 1) }),
        part([[-radius * 0.16, -radius * 1.12], [radius * 0.16, -radius * 1.12], [radius * 0.2, -radius * 0.94], [-radius * 0.2, -radius * 0.94]], { fillColor: color("#4a5160", 1) }),
        part(round, { fillColor: color("#333a48", 1) }),
        ...many(ROWS * COLUMNS, (index) => mirror(Math.floor(index / COLUMNS), index % COLUMNS)),
    ]
}

module.exports = { lights }
