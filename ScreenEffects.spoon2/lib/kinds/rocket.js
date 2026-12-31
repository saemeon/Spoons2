// A rocket that stands on its fins at y = 0, shakes, and takes off.

"use strict"

const { oval } = require("../sprites/outline.js")

/** The other side of an outline too: from the top down on the left, and up again on the right. */
const both = (side) => [...side, ...side.map(([x, y]) => [-x, y]).reverse()]
const mirrored = (points) => points.map(([x, y]) => [-x, y])

const HULL = both([[-5, -148], [-16, -126], [-25, -94], [-27, -62], [-21, -26]])
const NOSE = both([[-4, -151], [-12, -136], [-19, -117], [-8, -113]])
const SHADOW = [[6, -147], [16, -126], [25, -94], [27, -62], [21, -26], [10, -26], [15, -62], [14, -94], [8, -126]]
const FIN = [[-24, -66], [-40, -46], [-49, -22], [-48, 0], [-36, -14], [-20, -26]]
const KEEL = [[0, -56], [5, -34], [4, -4], [0, 0], [-4, -4], [-5, -34]]
const NOZZLE = [[-13, -28], [13, -28], [16, -14], [-16, -14]]

/** A flame under the nozzle that flickers. */
const flame = (width, length) => [[-width * 0.7, -15], [-width, -15 + length * 0.3], [-width * 0.45, -15 + length * 0.75], [0, -15 + length], [width * 0.45, -15 + length * 0.75], [width, -15 + length * 0.3], [width * 0.7, -15]]

/** `fire` is how long the flame is, and `shake` how far it goes to its sides. */
const burning = (fire, shake) => (phase) => {
    const beat = 2 * Math.PI * phase
    const dx = shake * Math.sin(2 * beat)
    const flicker = 1 + 0.16 * Math.sin(beat) + 0.1 * Math.sin(3 * beat)
    const at = (points) => points.map(([x, y]) => [x + dx, y])
    return {
        // Without a fire it is a point in the nozzle.
        flame: at(fire ? flame(15 + 3 * Math.sin(3 * beat), fire * flicker) : flame(1, 1)),
        core: at(fire ? flame(8, fire * 0.6 * (2 - flicker)) : flame(1, 1)),
        nozzle: at(NOZZLE), leftFin: at(FIN), rightFin: at(mirrored(FIN)),
        hull: at(HULL), shadow: at(SHADOW), nose: at(NOSE), keel: at(KEEL),
        rim: at(oval([0, -86], 13, 13)), glass: at(oval([0, -86], 9.5, 9.5)), light: at(oval([-3, -89], 3, 2.4)),
    }
}

// Seconds until it stands, until its fire starts, and until it takes off. Its smoke needs them too.
const TIMES = { rise: 2.4, wait: 1, shake: 1.6 }
const HEIGHT = 300

/** @type {import("../actors/actor.js").Kind} */
const rocket = {
    limbs: [
        { name: "flame", color: "#ff8a2b" }, { name: "core", color: "#fff1a8" }, { name: "nozzle", color: "#4a5160", sharp: true },
        { name: "leftFin", color: "#e0453a" }, { name: "rightFin", color: "#b9352c" }, { name: "hull" }, { name: "shadow", color: "#cdd4de" },
        { name: "nose", color: "#e0453a" }, { name: "keel", color: "#c93c32" },
        { name: "rim", color: "#7d8796" }, { name: "glass", color: "#5cc3ee" }, { name: "light", color: "#d9f3ff" },
    ],
    size: 1.7,
    colors: ["#f4f6f9"],
    reach: HEIGHT + 100,
    animations: {
        still: { frames: burning(0, 0), duration: 1 },
        shake: { frames: burning(26, 1.3), duration: 0.27 },
        fly: { frames: burning(95, 0.5), duration: 0.27 },
    },
    // It gets faster in steps, and an actor goes over from one speed to the next.
    states: {
        rise: { animation: "still", speed: HEIGHT / TIMES.rise, lasts: TIMES.rise, next: ["wait"] },
        wait: { animation: "still", speed: 0, lasts: TIMES.wait, next: ["shake"] },
        shake: { animation: "shake", speed: 0, lasts: TIMES.shake, next: ["off"] },
        off: { animation: "fly", speed: 45, lasts: 0.5, next: ["up"] },
        up: { animation: "fly", speed: 130, lasts: 0.4, next: ["fast"] },
        fast: { animation: "fly", speed: 290, lasts: 0.4, next: ["away"] },
        away: { animation: "fly", speed: 560, lasts: 60, next: ["away"] },
    },
}

module.exports = { rocket, TIMES, HEIGHT }
