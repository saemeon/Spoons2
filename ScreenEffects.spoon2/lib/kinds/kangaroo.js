// A kangaroo that hops, with a young one that looks out of its pouch, and stands to look around. Its feet are at y = 0.

"use strict"

const { bones, oval, end, lowest, raised } = require("../sprites/outline.js")

const BODY = [[-22, -30], [-25, -46], [-17, -64], [-4, -80], [5, -93], [10, -106], [21, -103], [21, -88], [20, -72], [16, -54], [12, -36], [0, -25], [-13, -24]]
const BELLY = [[17, -74], [18, -54], [13, -36], [4, -28], [6, -46], [11, -64]]
const HEAD = [[8, -96], [8, -106], [16, -112], [25, -109], [37, -101], [38, -95], [30, -92], [18, -90]]
const JOEY = [[14, -52], [14, -59], [20, -62], [26, -59], [32, -55], [28, -51], [21, -47], [18, -40], [13, -41]]

/** Around the hip: more bends it ahead. @returns {(corner: number[]) => number[]} */
const bent = (lean) => ([x, y]) => [-10 + (x + 10) * Math.cos(lean) - (y + 32) * Math.sin(lean), -32 + (x + 10) * Math.sin(lean) + (y + 32) * Math.cos(lean)]

/** `lean` is how far the body bends ahead, `leg` the angles of the hind leg, and `tail` those of the tail. */
function frame({ lean, leg, tail, arm = 0, ears = 0, peek = 0 }) {
    const at = bent(lean)
    const [thigh, shin, foot] = leg
    // The far leg is a little behind the near one, as both push together.
    /** @type {[number, number, number][]} */
    const upper = [[21, thigh, 14], [19, shin, 8]]
    const hind = (dx) => bones(at([-9 + dx, -36]), 25, upper)
    /** The foot is a limb of its own, as the ankle bends too sharply for one outline. It begins at the heel. */
    const sole = (dx) => bones(end(end(at([-9 + dx, -36]), upper), [[5, foot + 180, 0]]), 6, [[12, foot, 7.5], [16, foot, 5]])
    const front = (dx, more) => bones(at([12 + dx, -77]), 7, [[13, 28 + arm + more, 5], [12, 84 + arm + more, 4]])
    const ear = (dx, more) => bones(at([12 + dx, -108]), 4, [[9, 188 + more - ears, 7.5], [10, 184 + more - ears, 2]])
    /** @type {[number, number, number][]} */
    const parts = [[22, tail[0], 12], [22, tail[1], 7.5], [22, tail[2], 3]]
    const joey = ([x, y]) => at([x, y - 5 * peek])
    return {
        tail: bones(at([-16, -36]), 20, parts), farHind: hind(5), farFoot: sole(5), farFront: front(3, 14), farEar: ear(5, -10),
        body: BODY.map(at), belly: BELLY.map(at),
        joeyEar: bones(joey([16, -58]), 2.5, [[6, 190, 4], [5, 184, 1]]), joey: JOEY.map(joey), joeyEye: oval(joey([24, -57]), 1.2, 1.5),
        pouch: [[12, -50], [22, -50], [20, -38], [12, -29], [3, -31], [5, -43]].map(at),
        nearHind: hind(0), nearFoot: sole(0), nearFront: front(0, 0), head: HEAD.map(at), nearEar: ear(0, 0),
        eye: oval(at([22, -103]), 2, 2.5), nose: oval(at([37, -99]), 2.4, 1.9),
    }
}

/** Off the ground for 0.65 of a hop: stretched when it pushes, and gathered when it lands. */
function hop(phase) {
    const flight = Math.min(1, phase / 0.65)
    const height = 34 * Math.sin(Math.PI * flight)
    // 1 when the legs push, and 0 when they are ahead to land
    const push = 0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, phase / 0.45)) - (phase > 0.65 ? 0.5 * Math.cos(Math.PI * (phase - 0.65) / 0.35) - 0.5 : 0)
    const limbs = frame({
        lean: 0.55 + 0.12 * push, leg: [58 - 42 * push, -48 + 22 * push, 78 - 60 * push * (phase < 0.45 ? Math.min(1, 6 * phase) : 0)],
        tail: [-72 - 22 * push, -80 - 14 * Math.sin(2 * Math.PI * phase), -86 - 26 * Math.sin(2 * Math.PI * phase)], arm: 18 * push, ears: -16, peek: 0.3 - 0.6 * push,
    })
    return raised(limbs, height + lowest(Object.values(limbs)))
}

/** Stands upright on the feet and the tail, turns an ear, and the young one comes out further. */
function stand(phase) {
    const twitch = Math.max(0, Math.sin(2 * Math.PI * phase))
    const limbs = frame({
        lean: 0.04 * Math.sin(2 * Math.PI * phase), leg: [52, -44, 88], tail: [-42, -66, -88], arm: 5 * Math.sin(4 * Math.PI * phase), ears: 14 * twitch, peek: 0.6 + 0.5 * Math.sin(2 * Math.PI * phase - 1),
    })
    return raised(limbs, lowest([limbs.nearFoot, limbs.farFoot]))
}

/** @type {import("../actors/actor.js").Kind} */
const kangaroo = {
    limbs: [
        { name: "farFoot", shade: 0.66 }, { name: "farHind", shade: 0.7 }, { name: "farFront", shade: 0.72 }, { name: "farEar", shade: 0.75 }, { name: "tail", shade: 0.9 }, { name: "body" }, { name: "belly", color: "#ecd2ac" },
        { name: "joeyEar", shade: 0.8 }, { name: "joey", shade: 0.94 }, { name: "joeyEye", color: "#1f1510" }, { name: "pouch", color: "#dfbf93" },
        { name: "nearFoot", shade: 0.86 }, { name: "nearHind", shade: 0.93 }, { name: "nearFront", shade: 0.85 }, { name: "nearEar", shade: 0.88 }, { name: "head" }, { name: "eye", color: "#1f1510" }, { name: "nose", color: "#3b2620" },
    ],
    size: [1.6, 1.8],
    colors: ["#b9774a", "#a9704b", "#c08558"],
    reach: 150,
    animations: { hop: { frames: hop, duration: [0.6, 0.66] }, stand: { frames: stand, duration: 1.8 } },
    states: {
        hop: { animation: "hop", speed: [300, 340], lasts: [2, 3.6], next: ["stand"] },
        stand: { animation: "stand", speed: 0, lasts: [1.4, 2.6], next: ["hop"] },
    },
}

module.exports = kangaroo
