// A small plane with a rope behind it.

"use strict"

// Where the rope ends, behind the middle of the plane.
const ROPE = 130

const STILL = {
    rope: [[-58, -1.2], [-58, 1.2], [-ROPE, 1.2], [-ROPE, -1.2]],
    fin: [[-60, -3], [-68, -30], [-54, -30], [-38, -9]],
    body: [[-62, -5], [-20, -13], [20, -16], [46, -11], [56, 0], [46, 11], [10, 14], [-30, 7]],
    window: [[-4, -14], [4, -26], [16, -25], [24, -15]],
    wing: [[-18, 2], [18, 2], [6, 11], [-34, 11]],
}
const propeller = (half) => ({ ...STILL, propeller: [[57, -half], [60, 0], [57, half], [54, 0]] })

/**
 * @param {number} speed
 * @param {number} size
 * @returns {import("../actors/actor.js").Kind}
 */
function plane(speed, size) {
    return {
        limbs: [{ name: "rope", color: "#555555", sharp: true }, { name: "window", color: "#bfe3f5" }, { name: "fin", shade: 0.8 }, { name: "body" }, { name: "wing", shade: 0.7 }, { name: "propeller", color: "#444444" }],
        size,
        colors: ["#e4572e", "#f3a712", "#2e86ab"],
        animations: { fly: { frames: [propeller(28), propeller(6)], duration: 0.23 } },
        states: { fly: { animation: "fly", speed, lasts: 60, next: ["fly"] } },
    }
}

module.exports = { plane, ROPE }
