// A beaver that waddles, sits up to look around, and turns its face to you when it slaps its tail.
// All its frames are drawn as lists of points: no function is needed for a kind. Its feet are at
// y = 0.
//
// Each frame has all limbs, so from the side the second eye and ear lie on the first, and the
// round face is hidden in the head, which has the same colour.

"use strict"

/** @typedef {import("../sprites/animation.js").Frame} Frame */

/** @type {Frame} */
const STAND = {
    farHind: [[-24, -12], [-12, -12], [-10, 0], [-22, 0]],
    farFront: [[14, -12], [22, -12], [24, 0], [15, 0]],
    tail: [[-28, -14], [-46, -13], [-66, -8], [-68, -2], [-48, -3], [-28, -6]],
    body: [[-34, -8], [-37, -22], [-25, -36], [-5, -41], [13, -36], [25, -37], [36, -31], [43, -22], [38, -14], [25, -12], [12, -5], [-18, -4]],
    face: [[20, -28], [22, -32], [27, -34], [32, -31], [33, -26], [31, -21], [26, -19], [22, -22]],
    teeth: [[36, -14], [40, -16], [40, -9], [36, -8]],
    nose: [[40, -26], [45, -24], [44, -19], [39, -21]],
    ear: [[20, -37], [24, -41], [27, -36], [23, -33]],
    otherEar: [[20, -37], [24, -41], [27, -36], [23, -33]],
    eye: [[31, -30], [33, -28], [31, -26], [29, -28]],
    otherEye: [[31, -30], [33, -28], [31, -26], [29, -28]],
    nearHind: [[-32, -12], [-16, -12], [-14, 0], [-30, 0]],
    nearFront: [[8, -12], [17, -12], [19, 0], [9, 0]],
}

/** A frame that has only some limbs of its own. */
const like = (frame, limbs) => ({ ...frame, ...limbs })
const shift = (points, dx, dy) => points.map(([x, y]) => [x + dx, y + dy])
/** A leg whose foot is moved. */
const step = (leg, dx, dy) => [leg[0], leg[1], ...shift([leg[2], leg[3]], dx, dy)]

const WALK = [
    like(STAND, { nearHind: step(STAND.nearHind, 7, 0), farFront: step(STAND.farFront, 6, 0), farHind: step(STAND.farHind, -7, 0), nearFront: step(STAND.nearFront, -6, 0) }),
    like(STAND, { nearHind: step(STAND.nearHind, 0, 0), farFront: step(STAND.farFront, 0, 0), farHind: step(STAND.farHind, 0, -5), nearFront: step(STAND.nearFront, 0, -5), tail: shift(STAND.tail, 0, -2) }),
    like(STAND, { nearHind: step(STAND.nearHind, -7, 0), farFront: step(STAND.farFront, -6, 0), farHind: step(STAND.farHind, 7, 0), nearFront: step(STAND.nearFront, 6, 0) }),
    like(STAND, { nearHind: step(STAND.nearHind, 0, -5), farFront: step(STAND.farFront, 0, -5), farHind: step(STAND.farHind, 0, 0), nearFront: step(STAND.nearFront, 0, 0), tail: shift(STAND.tail, 0, -2) }),
]

const SIT = like(STAND, {
    farFront: [[14, -36], [18, -30], [28, -27], [27, -32]],
    body: [[-34, -7], [-37, -20], [-31, -36], [-18, -52], [-6, -64], [6, -70], [17, -65], [25, -56], [20, -48], [12, -42], [12, -18], [-10, -3]],
    face: shift(STAND.face, -18, -34),
    teeth: [[18, -48], [22, -50], [22, -43], [18, -42]],
    nose: shift(STAND.nose, -18, -34),
    ear: shift(STAND.ear, -19, -34),
    otherEar: shift(STAND.ear, -19, -34),
    eye: shift(STAND.eye, -18, -34),
    otherEye: shift(STAND.eye, -18, -34),
    nearFront: [[6, -36], [9, -28], [21, -23], [21, -29]],
})

// The head seen from the front, with the tail down and up.
const FACE = like(STAND, {
    body: [[-34, -8], [-37, -22], [-25, -36], [-5, -41], [13, -36], [25, -38], [34, -34], [38, -25], [35, -15], [25, -12], [12, -5], [-18, -4]],
    face: [[11, -27], [15, -38], [28, -43], [41, -38], [45, -27], [40, -16], [28, -12], [16, -16]],
    teeth: [[25, -20], [31, -20], [31, -11], [25, -11]],
    nose: [[23, -27], [33, -27], [30, -21], [26, -21]],
    ear: [[11, -39], [14, -46], [20, -43], [16, -37]],
    otherEar: [[45, -39], [42, -46], [36, -43], [40, -37]],
    eye: [[21, -34], [23.5, -31], [21, -28], [18.5, -31]],
    otherEye: [[35, -34], [37.5, -31], [35, -28], [32.5, -31]],
})
const SLAP = like(FACE, { tail: [[-28, -16], [-42, -28], [-56, -46], [-62, -43], [-48, -20], [-28, -8]] })

/** @type {import("../actors/actor.js").Kind} */
const beaver = {
    limbs: [{ name: "farHind", shade: 0.55 }, { name: "farFront", shade: 0.55 }, { name: "tail", shade: 0.45 }, { name: "nearHind", shade: 0.8 }, { name: "body" }, { name: "nearFront", shade: 0.8 }, { name: "ear", shade: 0.6 }, { name: "otherEar", shade: 0.6 }, { name: "face" }, { name: "teeth", color: "#fff3d6" }, { name: "nose", shade: 0.3 }, { name: "eye", color: "#111111" }, { name: "otherEye", color: "#111111" }],
    size: [1.7, 2],
    colors: ["#7b4f2e", "#6a4529", "#8a5a36"],
    animations: {
        walk: { frames: WALK, duration: [0.5, 0.6] },
        sit: { frames: [SIT], duration: 1 },
        face: { frames: [FACE], duration: 1 },
        slap: { frames: [FACE, SLAP], duration: 0.4 },
    },
    states: {
        walk: { animation: "walk", speed: [150, 180], lasts: [2, 4], next: ["look", "turn", "turn"] },
        look: { animation: "sit", speed: 0, lasts: [1, 2], next: ["walk", "turn"] },
        turn: { animation: "face", speed: 0, lasts: 0.5, next: ["slap"] },
        slap: { animation: "slap", speed: 0, lasts: 1.2, next: ["stare"], tells: { message: "bang", within: 1100, delay: 0.2 } },
        stare: { animation: "face", speed: 0, lasts: [0.5, 1], next: ["walk"] },
    },
}

module.exports = beaver
