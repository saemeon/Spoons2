// A penguin that waddles, and now and then drops on its belly to slide. Its feet are at y = 0.

"use strict"

const { bones, oval, radians } = require("../sprites/outline.js")

const BODY = [[-13, -4], [-20, -19], [-19, -40], [-13, -55], [-10, -67], [-1, -75], [9, -72], [13, -63], [13, -52], [18, -38], [18, -18], [12, -4]]
const BELLY = [[-1, -4], [-3, -22], [2, -42], [8, -52], [13, -49], [18, -36], [18, -18], [12, -4]]
const CHEEK = [[-6, -58], [-3, -65], [3, -61], [6, -53], [1, -50]]
const BEAK = [[11, -68], [26, -61], [11, -59]]
const TAIL = [[-12, -12], [-24, -2], [-10, -3]]
// Where it turns, on the ground, and where its head does
const FOOT = [2, 0]
const NECK = [0, -64]

/**
 * Turned around a point by some degrees, to the front.
 * @param {number[]} point
 * @param {number[]} middle
 * @param {number} degrees
 */
const turned = ([x, y], [px, py], degrees) => {
    const [cos, sin] = [Math.cos(radians(degrees)), Math.sin(radians(degrees))]
    return [px + (x - px) * cos - (y - py) * sin, py + (x - px) * sin + (y - py) * cos]
}

/** `down` is from 0, where it stands, to 1, where it lies on its belly. */
function frame({ lean = 0, down = 0, near = 0, far = 0, flippers = 12 }) {
    // It lies on its front, which is 18 before its middle.
    const at = (point) => {
        const [x, y] = turned(point, FOOT, lean + 82 * down)
        return [x - 34 * down, y - 14 * down]
    }
    // Its head stays up, so that it looks where it goes.
    const ahead = (point) => at(turned(point, NECK, -78 * down))
    const flipper = (dx, angle) => bones([-3 + dx, -50], 8, [[15, angle, 9], [13, angle - 6, 3]]).map(at)
    // The feet stay on the ground, but for one that is lifted. When it slides, they are behind it.
    const foot = (dx, lift) => [[-7, -5], [8, -5], [14, 0], [-7, 0]].map(([x, y]) => {
        const lying = at([x + dx, y])
        return [x + dx + (lying[0] - x - dx) * down, y - lift + (lying[1] - y + lift) * down]
    })
    return {
        farFlipper: flipper(8, flippers + 20), tail: TAIL.map(at), farFoot: foot(4, far), nearFoot: foot(-3, near),
        body: BODY.map(at), belly: BELLY.map(at), cheek: CHEEK.map(ahead), beak: BEAK.map(ahead),
        white: oval(ahead([5, -66]), 3, 3), eye: oval(ahead([5.8, -66]), 1.6, 1.6), nearFlipper: flipper(0, -flippers),
    }
}

function waddle(phase) {
    const side = Math.sin(2 * Math.PI * phase)
    return frame({ lean: 8 * side, near: 5 * Math.max(0, side), far: 5 * Math.max(0, -side), flippers: 24 + 8 * Math.cos(4 * Math.PI * phase) })
}

/** @type {import("../actors/actor.js").Kind} */
const penguin = {
    limbs: [{ name: "farFlipper", shade: 0.7 }, { name: "tail" }, { name: "farFoot", color: "#d9822b" }, { name: "nearFoot", color: "#f09a3e" }, { name: "body" }, { name: "belly", color: "#fbfaf5" }, { name: "cheek", color: "#f7c948" }, { name: "beak", color: "#f09a3e", sharp: true }, { name: "white", color: "#ffffff" }, { name: "eye", color: "#111111" }, { name: "nearFlipper", shade: 0.85 }],
    size: [1.25, 1.55],
    colors: ["#2b3240", "#232936", "#343b4b"],
    animations: {
        waddle: { frames: waddle, duration: [0.55, 0.65] },
        drop: { frames: (phase) => frame({ down: Math.min(1, phase / 0.7) ** 2, flippers: 24 + 60 * phase }), duration: 0.5 },
        slide: { frames: (phase) => frame({ down: 1, lean: 1.5 * Math.sin(2 * Math.PI * phase), flippers: 20 }), duration: 0.4 },
        rise: { frames: (phase) => frame({ down: 1 - Math.min(1, phase / 0.7), flippers: 60 - 36 * phase }), duration: 0.6 },
    },
    // An animation that is shown once lasts a little longer than its state, so that it does not begin anew.
    states: {
        waddle: { animation: "waddle", speed: [95, 125], lasts: [2, 5], next: ["drop"] },
        drop: { animation: "drop", speed: 220, lasts: 0.42, next: ["slide"] },
        slide: { animation: "slide", speed: [330, 420], lasts: [0.8, 1.8], next: ["rise"] },
        rise: { animation: "rise", speed: 60, lasts: 0.52, next: ["waddle"] },
    },
}

module.exports = penguin
