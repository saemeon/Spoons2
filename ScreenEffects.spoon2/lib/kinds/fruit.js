// Fruit, whole and cut in two. Each is drawn around 0, 0, and the cut is along the x axis.

"use strict"

const { oval, bones } = require("../sprites/outline.js")
const { many } = require("../shapes.js")

/** @typedef {import("../sprites/outline.js").Corner} Corner */
/** An outline and its colour. @typedef {{ points: Corner[], color: string, sharp?: boolean }} Shape */
/** How large one is, its colours from the outside in, and what makes it look like itself.
 * @typedef {{ radius: number, skin: string, rind: string, flesh: string, tall?: number, marks: Shape[], inside: (radius: number) => Shape[] }} Fruit */

/** Half of a disc, on one side of the cut. @returns {Corner[]} */
const half = (radius, side, tall = 1) => many(17, (index) => /** @type {Corner} */ ([radius * Math.cos(Math.PI * index / 16), side * tall * radius * Math.sin(Math.PI * index / 16)]))

const seeds = (count, far, color, size) => (radius) => many(count, (index) => {
    const angle = Math.PI * (index + 0.5) / count
    return { points: oval([far * radius * Math.cos(angle), far * radius * Math.sin(angle)], size, size * 1.3), color }
})
/** The walls between the pieces of an orange or a lemon. */
const walls = (color) => (radius) => many(5, (index) => {
    const angle = Math.PI * (index + 0.5) / 5
    const [x, y] = [Math.cos(angle), Math.sin(angle)]
    return { points: /** @type {Corner[]} */ ([[-y * 1.3, x * 1.3], [x * radius * 0.8 - y * 1.3, y * radius * 0.8 + x * 1.3], [x * radius * 0.8 + y * 1.3, y * radius * 0.8 - x * 1.3], [y * 1.3, -x * 1.3]]), color, sharp: true }
})
const shine = (radius) => ({ points: oval([-0.38 * radius, -0.42 * radius], radius * 0.17, radius * 0.11), color: "#ffffff" })
/** @returns {Shape[]} */
const stalk = (y) => [{ points: bones([0, y + 5], 5, [[17, 190, 4]]), color: "#6b4a2b" }, { points: [[2, y - 5], [13, y - 16], [27, y - 14], [18, y - 4]], color: "#5aa63c" }]

/** @type {Record<string, Fruit>} */
const FRUIT = {
    melon: {
        radius: 64, skin: "#3f9a45", rind: "#e4f2c4", flesh: "#ec4a48", inside: seeds(6, 0.52, "#2a1a16", 3.4),
        marks: [...[-0.62, -0.05, 0.52].map((at) => ({ points: /** @type {Corner[]} */ ([[64 * at, -46], [64 * at + 8, -16], [64 * at, 14], [64 * at + 7, 46], [64 * at + 15, 44], [64 * at + 9, 14], [64 * at + 17, -16], [64 * at + 9, -46]]), color: "#246b2e" })), shine(64)],
    },
    orange: { radius: 44, skin: "#f28a1e", rind: "#fff1d4", flesh: "#ffae42", inside: walls("#fff1d4"), marks: [{ points: oval([0, -36], 5, 3), color: "#4f8a35" }, shine(44)] },
    lemon: { radius: 40, tall: 0.8, skin: "#f7d322", rind: "#fffbe0", flesh: "#fbec7a", inside: walls("#fffbe0"), marks: [{ points: oval([38, 0], 8, 6), color: "#f7d322" }, { points: oval([-38, 0], 6, 5), color: "#f7d322" }, shine(40)] },
    apple: { radius: 44, skin: "#d62f3b", rind: "#fff8df", flesh: "#fdf0c4", inside: seeds(2, 0.3, "#5b3420", 3.6), marks: [...stalk(-42), shine(44)] },
    kiwi: { radius: 35, tall: 0.88, skin: "#84623c", rind: "#b9dc6d", flesh: "#86c13c", inside: (radius) => [...seeds(9, 0.5, "#1f2414", 1.9)(radius), { points: half(radius * 0.26, 1), color: "#eef3c6" }], marks: [shine(35)] },
    plum: { radius: 33, tall: 1.08, skin: "#6b3a8c", rind: "#c9568a", flesh: "#f2b33d", inside: (radius) => [{ points: half(radius * 0.36, 1), color: "#8b5a34" }], marks: [...stalk(-34), shine(33)] },
}

/** @param {Fruit} fruit @returns {Shape[]} */
const whole = ({ radius, tall = 1, skin, marks }) => [{ points: oval([0, 0], radius, radius * tall), color: skin }, ...marks]

/** One of the two halves: the one below the cut at 1, the one above it at -1. @param {Fruit} fruit @param {1 | -1} side @returns {Shape[]} */
const cut = ({ radius, tall = 1, skin, rind, flesh, inside }, side) => [
    { points: half(radius, side, tall), color: skin, sharp: true }, { points: half(radius * 0.92, side, tall), color: rind, sharp: true }, { points: half(radius * 0.82, side, tall), color: flesh, sharp: true },
    ...inside(radius).map((shape) => ({ ...shape, points: shape.points.map(([x, y]) => /** @type {Corner} */ ([x, side * tall * y])) })),
]

module.exports = { FRUIT, whole, cut }
