// A giraffe that walks slowly, and bends its neck to look at what is below. Its feet are at y = 0.

"use strict"

const { bones, oval, end, radians } = require("../sprites/outline.js")

const BODY = [[-40, -84], [-45, -98], [-38, -110], [-14, -116], [12, -124], [28, -128], [37, -112], [32, -90], [20, -80], [-8, -76], [-30, -77]]
// The patches: those of the body, and those of the neck as how far up they are, how far to the front, and how large
const PATCHES = [[-31, -98, 7, 7], [-15, -104, 7.5, 6.5], [1, -110, 7, 7], [-22, -86, 6.5, 5], [-6, -90, 7, 6], [10, -94, 7, 7], [18, -110, 7, 7.5], [26, -98, 4.5, 6]]
const COLLAR = [[0.12, -3, 5.5], [0.24, 4, 5], [0.38, -2.5, 5], [0.52, 3, 4.2], [0.66, -2, 4], [0.8, 1.5, 3.4]]
const NECK = 88

const wave = (phase) => Math.sin(2 * Math.PI * phase)

function leg(phase, place) {
    const upper = 17 * Math.cos(2 * Math.PI * phase)
    const back = Math.max(0, -wave(phase))
    return bones(place, 14, [[40, upper + 14 * back, 8], [36, upper - 26 * back, 6], [6, upper - 26 * back, 9]])
}

/** `bent` goes from 0, with the head high up, to 1, where it looks down ahead. */
function frame(legs, { bent = 0, sway = 0, flick = 0 }) {
    const angle = 157 - 62 * bent + sway
    /** @type {[number, number]} */
    const root = [23, -112]
    const top = end(root, [[NECK, angle, 0]])
    const [ahead, up] = [[-Math.cos(radians(angle)), Math.sin(radians(angle))], [Math.sin(radians(angle)), Math.cos(radians(angle))]]
    const along = (share, off) => [root[0] + up[0] * NECK * share + ahead[0] * off, root[1] + up[1] * NECK * share + ahead[1] * off]
    // The head hangs a little, more so on a neck that is bent.
    const tilt = radians(18 + 26 * bent)
    const onHead = ([x, y]) => [top[0] + x * Math.cos(tilt) - y * Math.sin(tilt), top[1] + x * Math.sin(tilt) + y * Math.cos(tilt)]
    const patches = [...PATCHES.map(([x, y, w, h]) => oval([x, y], w, h)), ...COLLAR.map(([share, off, size]) => oval(along(share, off), size, size))]
    return {
        farHind: leg(legs + 0.1 + 0.5, [-27, -82]), farFront: leg(legs + 0.9 + 0.5, [25, -82]),
        nearHind: leg(legs + 0.1, [-32, -82]), nearFront: leg(legs + 0.9, [19, -82]),
        tail: bones([-43, -102], 4, [[22, -14 + 8 * flick, 2.5], [14, -4 + 16 * flick, 2.5]]), tuft: oval(end([-43, -102], [[22, -14 + 8 * flick, 0], [17, -4 + 16 * flick, 0]]), 3.5, 6.5),
        mane: [along(-0.05, -13), along(0.4, -10), along(0.98, -8), along(1, 0), along(0.4, 0), along(0, 0)],
        body: BODY, neck: [along(-0.14, -13), along(0.3, -9), along(1.02, -6), along(1.04, 5), along(0.5, 8), along(0.12, 13), along(-0.12, 17)],
        ...Object.fromEntries(patches.map((points, index) => [`patch${index}`, points])),
        farHorn: bones(onHead([1, -6]), 3, [[11, 172, 2.6], [2, 172, 5]]), farEar: [[-4, -5], [-12, -13 - 4 * flick], [-15, -9 - 3 * flick], [-8, -2]].map(onHead),
        head: [[-8, 0], [-6, -8], [3, -11], [13, -8], [25, -3], [31, 2], [29, 8], [18, 9], [6, 9], [-4, 8]].map(onHead),
        muzzle: [[23, -4], [31, 1], [30, 8], [20, 9.5], [19, 2]].map(onHead), nostril: oval(onHead([28, 1]), 1.2, 1),
        nearHorn: bones(onHead([-2, -7]), 3, [[11, 180, 2.6], [2, 180, 5]]), nearEar: [[-5, -3], [-15, -9 + 5 * flick], [-19, -4 + 5 * flick], [-9, 2]].map(onHead),
        eye: oval(onHead([8, -4]), 2, 2.5),
    }
}

/** @type {import("../actors/actor.js").Kind} */
const giraffe = {
    limbs: [
        { name: "farHind", shade: 0.72 }, { name: "farFront", shade: 0.72 }, { name: "tail", shade: 0.85 }, { name: "tuft", color: "#4a2f1d" },
        { name: "nearHind", shade: 0.93 }, { name: "nearFront", shade: 0.93 }, { name: "mane", color: "#8a4b22" }, { name: "body" }, { name: "neck" },
        ...[...PATCHES, ...COLLAR].map((_, index) => ({ name: `patch${index}`, color: "#a65f2b" })),
        { name: "farHorn", color: "#6b3d1f" }, { name: "farEar", shade: 0.75 }, { name: "head" }, { name: "muzzle", color: "#f6e3bd" }, { name: "nostril", color: "#6b3d1f" },
        { name: "nearHorn", color: "#7d4a26" }, { name: "nearEar", shade: 0.88 }, { name: "eye", color: "#1f1510" },
    ],
    size: [1.7, 1.95],
    colors: ["#f0c067", "#eab65a", "#f2c878"],
    reach: 230,
    animations: {
        walk: { frames: (phase) => frame(phase, { sway: 3 * wave(2 * phase), flick: wave(phase) }), duration: [1.5, 1.65] },
        // Down for a while, and up again
        look: { frames: (phase) => {
            const bent = Math.min(1, 1.5 * Math.sin(Math.PI * phase)) ** 2
            return frame(0.25, { bent, sway: 3 * bent * wave(3 * phase), flick: wave(3 * phase) })
        }, duration: 3.4 },
    },
    states: {
        walk: { animation: "walk", speed: [115, 135], lasts: [4, 7], next: ["look"] },
        look: { animation: "look", speed: 0, lasts: 3.3, next: ["walk"] },
    },
}

module.exports = giraffe
