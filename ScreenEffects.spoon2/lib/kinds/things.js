// The things that a human can use: carry them, or play on them. A thing knows how it looks and how
// it is held, and nothing else of the human. Something new to use is a new entry here.

"use strict"

const { bones } = require("../sprites/outline.js")
const { arm } = require("./human/arms.js")

/** @typedef {import("../sprites/outline.js").Corner} Corner */
/** @typedef {import("./human/arms.js").Arm} Arm */

/**
 * What a thing needs to know of the one who uses it: the size, and where the shoulders and the
 * mouth are.
 * @typedef {{ size: number, far: Corner, near: Corner, mouth: Corner }} Pose
 *
 * `limbs` are for someone of a size. `use` gives the arms that hold it, and the points of its limbs, at a phase of a double step. The
 * limbs lie between the head and the near arm.
 * @typedef {{ limbs: (size: number) => import("../sprites/sprite.js").Limb[], use: (phase: number, pose: Pose) => { far: Arm, near: Arm, frame: import("../sprites/animation.js").Frame } }} Thing
 */

// Whatever the size of the human: how high the middle of a sign is, in points of the world, how
// large it is, and how far ahead of the feet it is held, in points of the human.
const SIGN = { height: 208, w: 84, h: 78, letter: 59 }
const HOLD = 15

const GOLD = "#e0a526"
const turn = (phase) => 2 * Math.PI * phase
/** @returns {Corner[]} */
const box = (x, y, w, h) => [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]]

/** Both hands around a pole. @type {{ far: Arm, near: Arm }} */
const AROUND = { far: [118, 168], near: [112, 172] }

function pole({ near }, top) {
    return box(HOLD, (near[1] - 10 + top) / 2, 3, near[1] - 10 - top)
}

/**
 * A sign that is held up, with a letter on it.
 * @param {string} letter
 * @returns {Thing}
 */
const sign = (letter) => ({
    limbs: (size) => [
        { name: "pole", color: "#8a6238", sharp: true },
        { name: "board", color: "#fffaf0", sharp: true },
        { name: "letter", text: letter, textSize: SIGN.letter / size, width: SIGN.w / size, color: ["#c0392b", "#1f618d", "#1e8449", "#7d3c98", "#b9770e"] },
    ],
    use(phase, pose) {
        const y = -SIGN.height / pose.size
        return { ...AROUND, frame: { pole: pole(pose, y), board: box(HOLD, y, SIGN.w / pose.size, SIGN.h / pose.size), letter: [[HOLD, y]] } }
    },
})

/** A pole for one end of a cloth. @type {Thing} */
const clothPole = {
    limbs: () => [{ name: "pole", color: "#8a6238", sharp: true }],
    use: (phase, pose) => ({ ...AROUND, frame: { pole: pole(pose, -(SIGN.height + 54) / pose.size) } }),
}

/** @type {Thing} */
const trumpet = {
    limbs: () => [{ name: "trumpet", color: GOLD }],
    use(phase, { mouth: [x, y] }) {
        // It goes up and down a little, as if with the tune.
        const nod = 3 * Math.sin(turn(phase))
        /** @type {Corner[]} */
        const outline = [[x, y - 1], [x + 24, y - 2 + nod / 2], [x + 38, y - 10 + nod], [x + 38, y + 8 + nod], [x + 24, y + 2 + nod / 2], [x + 20, y + 7], [x + 9, y + 7], [x + 7, y + 1.5]]
        return { far: [82, 142], near: [70, 136], frame: { trumpet: outline } }
    },
}

/** @type {Thing} */
const trombone = {
    limbs: () => [{ name: "slide", color: "#c98f1c", sharp: true }, { name: "bell", color: GOLD }],
    use(phase, { mouth: [x, y] }) {
        // One slide out and in with each double step
        const out = 34 + 12 * Math.sin(turn(phase))
        /** @type {Corner[]} */
        const slide = [[x, y - 1], [x + out, y - 1], [x + out, y + 7], [x + 6, y + 7], [x + 6, y + 4.5], [x + out - 2.5, y + 4.5], [x + out - 2.5, y + 1.5], [x, y + 1.5]]
        /** @type {Corner[]} */
        const bell = [[x - 14, y - 8], [x + 14, y - 9], [x + 27, y - 17], [x + 27, y], [x + 14, y - 6], [x - 14, y - 5]]
        return { far: [70, 145], near: [80 + 8 * Math.sin(turn(phase)), 116 - 8 * Math.sin(turn(phase))], frame: { slide, bell } }
    },
}

/** @type {Thing} */
const drum = {
    limbs: () => [
        { name: "farStick", color: "#d9b382", sharp: true },
        { name: "drum", color: "#b03a2e", sharp: true }, { name: "upperRim", color: "#f4ecd8", sharp: true }, { name: "lowerRim", color: "#f4ecd8", sharp: true },
        { name: "nearStick", color: "#d9b382", sharp: true },
    ],
    use(phase, { far, near }) {
        // The two hands beat in turn, twice in a double step each.
        const beat = Math.sin(2 * turn(phase))
        /** @type {{ far: Arm, near: Arm }} */
        const arms = { far: [22, 84 - 16 * beat], near: [12, 84 + 16 * beat] }
        const top = near[1] + 17
        const stick = (shoulder, angles, height) => {
            const [x, y] = arm(shoulder, angles).hand
            return bones([x, y], 2, [[15, 78 + height, 2]])
        }
        return {
            ...arms,
            frame: {
                farStick: stick(far, arms.far, -14 * beat), nearStick: stick(near, arms.near, 14 * beat),
                drum: box(24, top + 10, 27, 18), upperRim: box(24, top + 1.5, 29, 3), lowerRim: box(24, top + 18.5, 29, 3),
            },
        }
    },
}

module.exports = { sign, clothPole, trumpet, trombone, drum, SIGN, HOLD }
