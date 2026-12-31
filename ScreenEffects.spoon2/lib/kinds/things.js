// The things that a human can use: carry them, or play on them. A thing knows how it looks and how
// it is held, and nothing else of the human. Something new to use is a new entry here.

"use strict"

const { board, glyph, glyphScale } = require("../sprites/things.js")
const { bones } = require("../sprites/outline.js")
const { signs } = require("../shapes.js")
const { arm } = require("./human/arms.js")

/** @typedef {import("../sprites/outline.js").Corner} Corner */
/** @typedef {import("./human/arms.js").Arm} Arm */

/**
 * What a thing needs to know of the one who uses it: the size, and where the shoulders and the
 * mouth and an ear are.
 * @typedef {{ size: number, far: Corner, near: Corner, mouth: Corner, ear: Corner }} Pose
 *
 * `limbs` are for someone of a size. `use` gives the arms that hold it, and the points of its limbs, at a phase of a double step. It can give `legs` and more
 * of a posture too, and then the thing leans with the body. The
 * limbs lie between the head and the near arm.
 * @typedef {{ limbs: (size: number) => import("../sprites/sprite.js").Limb[], use: (phase: number, pose: Pose) => import("./human/arms.js").Posture & { frame: import("../sprites/animation.js").Frame } }} Thing
 */

// Whatever the size of the human: how high the middle of a sign is, in points of the world, how
// large it is, and how far ahead of the feet it is held, in points of the human.
const SIGN = { height: 208, w: 84, h: 78, letter: 59 }
const HOLD = 15

const GOLD = "#e0a526"
const turn = (phase) => 2 * Math.PI * phase
/** @returns {Corner[]} */
const box = (x, y, w, h) => [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]]

/** How far ahead of the feet a pole is. */
const ahead = ({ near }) => near[0] + 1 + HOLD

/** Both hands around a pole. @type {{ far: Arm, near: Arm }} */
const AROUND = { far: [118, 168], near: [112, 172] }

function pole(pose, top) {
    const { near } = pose
    return box(ahead(pose), (near[1] - 10 + top) / 2, 3, near[1] - 10 - top)
}

/**
 * A sign that is held up, with a letter on it. It has a rim, and `tilt` is how many degrees it is
 * turned, as if made by hand.
 * @param {string} letter
 * @param {{ ground: string, ink: string, rim: string, tilt?: number }} look
 * @returns {Thing}
 */
const sign = (letter, { ground, ink, rim, tilt = 0 }) => ({
    limbs: (size) => [
        { name: "pole", color: "#8a6238", sharp: true },
        { name: "board", scale: 1 / size, thing: board(letter, { w: SIGN.w, h: SIGN.h, radius: 14, ground, rim, width: 4, size: SIGN.letter, ink }) },
    ],
    use(phase, pose) {
        const y = -SIGN.height / pose.size
        return { ...AROUND, frame: { pole: pole(pose, y), board: [[ahead(pose), y, tilt]] } }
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

/**
 * A broad sign with a slogan, which goes up and down while one shouts.
 * @param {string} text
 * @param {number} height Of its middle, in points of the world
 * @param {number} [beat] How far it goes up and down
 * @param {string} [ground] The colour of the sign
 * @returns {Thing}
 */
const placard = (text, height, beat = 0, ground = "#fffaf0") => {
    // The width of a sign is a guess, on the wide side.
    const width = 24 + 17 * signs(text).length
    return {
        limbs: (size) => [
            { name: "pole", color: "#8a6238", sharp: true },
            { name: "board", scale: 1 / size, thing: board(text, { w: width, h: 46, radius: 9, ground, size: 27, ink: "#222222" }) },
        ],
        use(phase, pose) {
            const y = -(height + beat * Math.sin(2 * turn(phase))) / pose.size
            return { ...AROUND, frame: { pole: pole(pose, y), board: [[ahead(pose), y]] } }
        },
    }
}

/**
 * Something small that is shown as an emoji, in the near hand.
 * @param {string} emoji
 * @param {Arm} near How the arm is held
 * @param {[number, number]} off From the hand to the middle of the emoji
 * @returns {Thing}
 */
const held = (emoji, near, [x, y]) => ({
    limbs: () => [{ name: "held", thing: glyph(emoji), scale: glyphScale(26), mirrors: true }],
    use(phase, pose) {
        const hand = arm(pose.near, near).hand
        return { far: [10, 30], near, frame: { held: [[hand[0] + x, hand[1] + y + Math.sin(2 * turn(phase))]] } }
    },
})

/** A megaphone before the mouth. */
const megaphone = held("📣", [70, 140], [9, -5])
/** A flag that is held up. */
const flag = held("🚩", [115, 170], [7, -10])

/**
 * A shield before the body, or raised against what comes.
 * @param {boolean} isRaised
 * @returns {Thing}
 */
const shield = (isRaised) => ({
    limbs: () => [{ name: "shield", color: "#9fbccb" }, { name: "stripe", color: "#24344d", sharp: true }],
    use(phase, { near }) {
        const [away, y, lean] = isRaised ? [26, -74, 9] : [23, -52, 1]
        const x = near[0] + away
        /** @type {(half: number, from: number, to: number) => Corner[]} */
        const plate = (half, from, to) => [[x - half - lean * from / 30, y + from], [x + half - lean * from / 30, y + from], [x + half - lean * to / 30, y + to], [x - half - lean * to / 30, y + to]]
        const [upper, lower] = isRaised ? [100, 105] : [30, 80]
        return { far: [upper, lower], near: [upper - 8, lower - 4], frame: { shield: plate(5, -33, 33), stripe: plate(4, -6, 4) } }
    },
})

module.exports = { sign, clothPole, trumpet, trombone, drum, placard, held, megaphone, flag, shield, SIGN, HOLD }
