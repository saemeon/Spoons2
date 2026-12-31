// A fish that swims through the air, and darts off now and then. Its middle is at y = 0.

"use strict"

const { oval } = require("../sprites/outline.js")

const BODY = [[-26, 0], [-18, -9], [-4, -17], [12, -17], [25, -10], [32, 0], [25, 9], [12, 15], [-4, 15], [-18, 8]]
const TAIL = [[-22, 0], [-33, -11], [-46, -16], [-41, 0], [-46, 16], [-33, 11]]
const BACK = [[-14, -11], [-8, -25], [8, -26], [16, -15], [2, -14]]
const BELOW = [[-8, 12], [-14, 23], [-1, 21], [8, 13]]
const FIN = [[6, 1], [-4, 0], [-11, 7], [-4, 11], [5, 7]]
const STRIPE = [[8, -17.5], [15, -16.5], [16, 0], [14, 14.5], [7, 15], [10, 0]]
const NARROW = [[-14, -11], [-9, -14], [-7, 0], [-9, 13], [-14, 10], [-12, 0]]

/** A wave runs along the fish, stronger to its tail, which also gets shorter when it goes to the side. */
function swimming(strength) {
    return (phase) => {
        const beat = 2 * Math.PI * phase
        const at = ([x, y]) => [x, y + strength * ((32 - x) / 40) ** 2 * Math.sin(beat + x / 22)]
        const side = 0.72 + 0.28 * Math.cos(beat)
        return {
            tail: TAIL.map(([x, y]) => at([-22 + (x + 22) * side, y])),
            back: BACK.map(at), below: BELOW.map(at), body: BODY.map(at), stripe: STRIPE.map(at), narrow: NARROW.map(at),
            fin: FIN.map(([x, y]) => at([x, y + (6 - x) * 0.3 * Math.sin(beat)])),
            white: oval(at([22, -4]), 4, 4), eye: oval(at([23, -4]), 2.2, 2.2),
        }
    }
}

/** @type {import("../actors/actor.js").Kind} */
const fish = {
    limbs: [{ name: "tail", shade: 0.82 }, { name: "back", shade: 0.82 }, { name: "below", shade: 0.82 }, { name: "body" }, { name: "stripe", color: "#fffaf0" }, { name: "narrow", color: "#fffaf0" }, { name: "fin", shade: 0.75 }, { name: "white", color: "#ffffff" }, { name: "eye", color: "#15181f" }],
    size: [0.9, 1.9],
    colors: ["#ff7f2a", "#2f8fd8", "#f4b81f", "#1fae9a", "#e2527a"],
    animations: { swim: { frames: swimming(3), duration: [0.7, 0.9] }, dart: { frames: swimming(5), duration: 0.32, keepsPhase: true } },
    states: {
        swim: { animation: "swim", speed: [110, 170], lasts: [1.5, 4], next: ["dart", "swim"] },
        dart: { animation: "dart", speed: [380, 480], lasts: [0.4, 0.8], next: ["swim"] },
    },
}

module.exports = fish
