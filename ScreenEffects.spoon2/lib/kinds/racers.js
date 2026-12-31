// Who runs in a race: horses with jockeys, and greyhounds behind a lure. Each has a number and its own
// colours. Feet are at y = 0.

"use strict"

const { bones, oval, lowest, raised } = require("../sprites/outline.js")
const { board } = require("../sprites/things.js")
const horse = require("./horse.js")

const INK = "#1c1a22"
const WHITE = "#f7f5ef"

// The jockeys: the colours of the shirt, the sleeves and the cap.
const SILKS = [["#d62f3a", WHITE, "#d62f3a"], ["#2456c4", "#f4c430", "#f4c430"], ["#1f8a4c", "#1f8a4c", WHITE], ["#f4c430", INK, INK], ["#8e3fb0", "#f08cc0", "#8e3fb0"], ["#ef7d1a", "#2456c4", WHITE]]

// The jackets of the greyhounds: what they are made of, and the ink of the number, as on a real track.
const JACKETS = [["#d62f3a", WHITE], ["#2456c4", WHITE], [WHITE, INK], [INK, WHITE], ["#ef7d1a", INK], ["#2f9e58", WHITE]]

const turn = (phase) => 2 * Math.PI * phase

/**
 * Runs, each time at a new speed, until it has won. Then it takes the cup, and runs home more slowly.
 * @param {string} runs
 * @param {string} wins
 * @param {[number, number]} speed
 * @param {[number, number]} lasts
 */
const racing = (runs, wins, speed, lasts) => ({
    race: { animation: runs, speed, lasts, next: ["race"], on: { won: "win" } },
    win: { animation: wins, speed: 0.8 * speed[0], lasts: 60, next: ["win"], tells: { message: "take" } },
})

const badge = (number, { ground, ink, size }) => board(`${number}`, { w: size * 1.3, h: size * 1.15, radius: 2, ground, size, ink })

/** One who stands in the stirrups, and stays calmer than the back of the horse. The winner holds up a hand. */
function jockey(phase, hasWon) {
    const lift = 1.5 * Math.sin(turn(phase) + 1.4)
    const push = 2 * Math.sin(turn(phase) - 0.5)
    const at = ([x, y]) => [x, y + lift]
    const reins = [29 + push, -76 + push / 2]
    const [hand, sleeve] = hasWon
        ? [at([15, -114]), [[11, 150, 6.5], [15, 174, 4.5]]]
        : [reins, [[12, 12, 6.5], [Math.hypot(reins[0] - 10.5, reins[1] + 78.3 - lift), 82, 4.5]]]
    return {
        leg: bones(at([-13, -80]), 10, [[17, 66, 8], [8, -20, 6]]),
        boot: bones(at([-1, -67]), 6.5, [[12, -28, 5], [7, 68, 4]]),
        shirt: bones(at([-17, -79]), 13, [[13, 112, 15], [16, 118, 10]]),
        rein: bones(reins, 1.5, [[30, 78, 1.5]]),
        sleeve: bones(at([8, -90]), 8, sleeve),
        // Not drawn: where the cup is (see ../actors/prop.js)
        hand: [hand],
        head: oval(at([18, -99]), 6.5, 7),
        cap: [[10, -99], [11, -106], [17, -109.5], [23, -107], [25.5, -102.5], [31, -101], [30, -99.5], [21, -101]].map(at),
        goggles: bones(at([19, -99.5]), 3, [[6, 92, 3]]),
    }
}

/**
 * A horse with a jockey.
 * @param {number} number From 1
 * @returns {import("../actors/actor.js").Kind}
 */
function racehorse(number) {
    const [shirt, sleeve, cap] = SILKS[(number - 1) % SILKS.length]
    const { gallop } = /** @type {any} */ (horse).animations
    const frames = (hasWon) => (phase) => {
        // As much as the back goes up and down under the saddle
        const lift = 3 * Math.sin(turn(phase) + 0.6)
        return { ...gallop.frames(phase), ...jockey(phase, hasWon), saddle: [[-27, -63 + lift], [0, -61 + lift], [1, -43 + lift], [-26, -44 + lift]], number: [[-17, -52 + lift]] }
    }
    return {
        ...horse,
        limbs: [.../** @type {any} */ (horse).limbs,
            { name: "saddle", color: WHITE, sharp: true }, { name: "number", thing: badge(number, { ground: WHITE, ink: INK, size: 13 }) },
            { name: "rein", color: "#2a1d14", sharp: true }, { name: "leg", color: WHITE }, { name: "boot", color: INK }, { name: "shirt", color: shirt },
            { name: "head", color: "#e0a878" }, { name: "goggles", color: INK }, { name: "cap", color: cap }, { name: "sleeve", color: sleeve }],
        size: 1.7,
        colors: ["#7a4a26", "#4a3222", "#94602f", "#5c3a24", "#8b8580"],
        animations: { gallop: { ...gallop, frames: frames(false) }, win: { ...gallop, frames: frames(true), keepsPhase: true } },
        states: racing("gallop", "win", [400, 500], [0.8, 1.6]),
    }
}

const HOUND = [[-41, -40], [-39, -50], [-28, -56], [-12, -57], [4, -56], [20, -57], [31, -64], [40, -73], [48, -75], [56, -70], [68, -65], [67, -61], [54, -61], [45, -61], [38, -52], [32, -40], [20, -31], [6, -35], [-10, -43], [-24, -41], [-34, -36]]

/** Twice in a round all feet are off the ground: once stretched, and once with the legs under the body. */
function sprint(phase) {
    const stretch = Math.cos(turn(phase))
    const [back, forth] = [Math.max(0, Math.sin(turn(phase))), Math.max(0, -Math.sin(turn(phase)))]
    const arch = 3.5 * (1 - stretch)
    // When the legs come together, the back is round and the body shorter.
    const at = ([x, y]) => [x * (0.95 + 0.05 * stretch), y - arch * Math.max(0, 1 - ((x + 10) / 34) ** 2) + 0.05 * x * Math.sin(turn(phase))]
    const front = (dx, late) => bones(at([24 + dx, -40]), 10, [[19, 8 + 62 * stretch - late, 5.5], [18, 8 + 62 * stretch - 95 * forth - late, 3], [5, 50 + 40 * stretch, 3]])
    const hind = (dx, late) => bones(at([-31 + dx, -44]), 15, [[18, 18 - 52 * stretch + 25 * back + late, 7], [16, -28 - 48 * stretch - 35 * back + late, 3.5], [11, 15 - 45 * stretch + late, 3]])
    const frame = {
        farHind: hind(4, 9), farFront: front(3, 9),
        tail: bones(at([-39, -45]), 4.5, [[16, -52 + 8 * stretch, 3], [16, -72 + 14 * stretch, 2], [10, -95 + 18 * stretch, 1]]),
        nearHind: hind(0, 0), body: HOUND.map(at), nearFront: front(0, 0),
        jacket: [[-20, -57], [-4, -58], [14, -57.5], [21, -56], [22, -36], [17, -32], [5, -35.5], [-10, -43], [-21, -42]].map(at),
        number: [at([2, -47])],
        // Not drawn: a dog has the cup in its mouth.
        hand: [at([68, -60])],
        ear: [[41, -73], [45, -73], [40, -68], [31, -69]].map(at),
        eye: oval(at([53, -69]), 1.7, 1.7), nose: oval(at([68, -63.5]), 2.2, 2),
    }
    // It flies higher when it is stretched, and pushes itself up when a foot touches the ground.
    const deep = lowest([frame.nearHind, frame.farHind, frame.nearFront, frame.farFront])
    return raised(frame, Math.max(deep, -4) + 5 * stretch ** 2)
}

/**
 * A greyhound in its jacket.
 * @param {number} number From 1
 * @returns {import("../actors/actor.js").Kind}
 */
function greyhound(number) {
    const [ground, ink] = JACKETS[(number - 1) % JACKETS.length]
    return {
        limbs: [{ name: "farHind", shade: 0.65 }, { name: "farFront", shade: 0.65 }, { name: "tail", shade: 0.85 }, { name: "nearHind", shade: 0.93 }, { name: "body" }, { name: "nearFront", shade: 0.93 },
            { name: "jacket", color: ground }, { name: "number", thing: badge(number, { ground, ink, size: 15 }) }, { name: "ear", shade: 0.7 }, { name: "eye", color: INK }, { name: "nose", color: INK }],
        size: 1.35,
        colors: ["#8d9199", "#c9a26b", "#6b5344", "#b9b4ab", "#54575f"],
        animations: { sprint: { frames: sprint, duration: [0.36, 0.4] } },
        states: racing("sprint", "sprint", [500, 610], [0.7, 1.4]),
    }
}

/** A hare of cloth on a sledge, which shakes. @type {import("../actors/actor.js").Kind} */
const lure = {
    limbs: [{ name: "sledge", color: "#3b3f4a", sharp: true }, { name: "pole", color: "#8b919d", sharp: true }, { name: "legs", shade: 0.8 }, { name: "tail", color: "#ffffff" }, { name: "body" }, { name: "ears", shade: 0.85 }, { name: "eye", color: INK }],
    size: 1.4,
    colors: ["#d8c3a0"],
    animations: { slide: { duration: 0.3, frames: (phase) => {
        const shake = 1.6 * Math.sin(turn(phase))
        const at = ([x, y]) => [x, y + shake * (1 + x / 30)]
        return {
            sledge: [[-20, -5], [20, -5], [25, 0], [-20, 0]], pole: [[-2, -22], [2, -22], [2, -5], [-2, -5]],
            legs: [[-34, -17], [-20, -24], [16, -24], [36, -18], [35, -15], [14, -18], [-18, -17], [-34, -14]].map(at),
            tail: oval(at([-25, -31]), 5, 5),
            body: [[-24, -28], [-14, -36], [4, -36], [16, -39], [25, -39], [32, -33], [26, -28], [12, -23], [-12, -21]].map(at),
            ears: [[20, -37], [10, -46], [-6, -49 + shake], [-5, -45 + shake], [10, -40]].map(at), eye: oval(at([25, -34.5]), 1.8, 1.8),
        }
    } } },
    states: { slide: { animation: "slide", speed: 590, lasts: 60, next: ["slide"] } },
}

module.exports = { racehorse, greyhound, lure }
